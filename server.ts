import "dotenv/config";
import express from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";
const CACHE_DIR = path.join(__dirname, ".tts-cache");

// Ensure persistent WAV cache directory exists so generated narrations survive restarts
try {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
} catch {
  // Ignore if read-only filesystem; memory cache still works
}

// Dedicated v1beta client for Gemini 3.8 TTS (required for speechMetadata & speechConfig)
const apiKey = process.env.GEMINI_API_KEY?.trim();
const ttsAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

const TTS_MODELS = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"] as const;

// Memory + disk cache for generated Spanish WAV narrations
const ttsCache = new Map<string, Buffer>();
const inFlightTts = new Map<string, Promise<Buffer>>();
const modelCooldownUntil = new Map<string, number>();

function getCacheFilePath(cacheKey: string): string {
  const hash = crypto.createHash("sha256").update(cacheKey).digest("hex").slice(0, 24);
  return path.join(CACHE_DIR, `${hash}.wav`);
}

function readCachedWav(cacheKey: string): Buffer | null {
  const mem = ttsCache.get(cacheKey);
  if (mem) return mem;

  try {
    const filePath = getCacheFilePath(cacheKey);
    if (fs.existsSync(filePath)) {
      const buf = fs.readFileSync(filePath);
      if (buf.length > 44) {
        ttsCache.set(cacheKey, buf);
        return buf;
      }
    }
  } catch {
    // Ignore disk read failure
  }
  return null;
}

function writeCachedWav(cacheKey: string, wavBuffer: Buffer): void {
  ttsCache.set(cacheKey, wavBuffer);
  try {
    const filePath = getCacheFilePath(cacheKey);
    fs.writeFileSync(filePath, wavBuffer);
  } catch {
    // Ignore disk write failure
  }
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("quota") ||
    msg.includes("Quota")
  );
}

async function synthesizeWithModel(model: string, text: string): Promise<Buffer> {
  if (!ttsAi) {
    throw new Error("NO_API_KEY");
  }

  const response = await ttsAi.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            text,
            speechMetadata: {
              style:
                "Voz masculina cálida, profunda, emotiva, cercana y natural en español latinoamericano. Habla con ternura, sinceridad y ritmo pausado.",
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "Charon" },
        },
      },
    },
  });

  const base64Audio =
    response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!base64Audio) {
    throw new Error("EMPTY_AUDIO_RESPONSE");
  }

  return Buffer.from(base64Audio, "base64");
}

async function generateSpanishNarrationWav(cacheKey: string, text: string): Promise<Buffer> {
  const cached = readCachedWav(cacheKey);
  if (cached) {
    return cached;
  }

  const existingPromise = inFlightTts.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  if (!ttsAi) {
    throw new Error("NO_API_KEY");
  }

  const task = (async () => {
    const now = Date.now();
    let sawQuotaError = false;

    for (const model of TTS_MODELS) {
      const blockedUntil = modelCooldownUntil.get(model) ?? 0;
      if (blockedUntil > now) {
        sawQuotaError = true;
        continue;
      }

      try {
        const wavBuffer = await synthesizeWithModel(model, text);
        writeCachedWav(cacheKey, wavBuffer);
        return wavBuffer;
      } catch (err) {
        if (isQuotaError(err)) {
          sawQuotaError = true;
          // Pause retries for 30 minutes on this model to avoid repeated 429 quota failures
          modelCooldownUntil.set(model, Date.now() + 30 * 60 * 1000);
          console.warn(`[TTS] Quota limit reached for ${model}; switching to fallback.`);
          continue;
        }
        throw err;
      }
    }

    if (sawQuotaError) {
      throw new Error("QUOTA_EXCEEDED");
    }
    throw new Error("TTS_UNAVAILABLE");
  })();

  inFlightTts.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlightTts.delete(cacheKey);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req, res) => {
    const now = Date.now();
    const anyAvailable = TTS_MODELS.some(
      (m) => (modelCooldownUntil.get(m) ?? 0) <= now
    );
    res.json({ ok: true, ttsReady: Boolean(ttsAi) && anyAvailable });
  });

  app.post("/api/tts", async (req, res) => {
    const sectionId =
      typeof req.body?.sectionId === "string" ? req.body.sectionId.trim() : "default";
    const text =
      typeof req.body?.text === "string" ? req.body.text.trim() : "";

    if (!text || text.length > 1200) {
      res.status(400).json({ error: "Texto de narración inválido." });
      return;
    }

    const cacheKey = `${sectionId}:${text}`;

    // Always serve cached audio immediately even if quota is currently exhausted
    const cached = readCachedWav(cacheKey);
    if (cached) {
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Content-Length", String(cached.length));
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.status(200).send(cached);
      return;
    }

    if (!ttsAi) {
      res.status(503).json({
        error: "Servicio de voz no configurado.",
        fallback: true,
      });
      return;
    }

    try {
      const wavBuffer = await generateSpanishNarrationWav(cacheKey, text);
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Content-Length", String(wavBuffer.length));
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.status(200).send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      if (message === "QUOTA_EXCEEDED") {
        res.status(429).json({
          error: "Límite temporal de voz Gemini alcanzado; usando voz del navegador.",
          quotaExceeded: true,
          fallback: true,
        });
        return;
      }
      console.warn("[TTS] Narration fallback triggered:", message);
      res.status(502).json({
        error: "No se pudo generar la narración en este momento.",
        fallback: true,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir, { index: false }));
    app.get("/{*path}", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Not found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
