import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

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

// In-memory cache for generated Spanish WAV narrations to ensure instant replay & zero lag
const ttsCache = new Map<string, Buffer>();
const inFlightTts = new Map<string, Promise<Buffer>>();

async function generateSpanishNarrationWav(cacheKey: string, text: string): Promise<Buffer> {
  const cached = ttsCache.get(cacheKey);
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
    const response = await ttsAi.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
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

    const wavBuffer = Buffer.from(base64Audio, "base64");
    ttsCache.set(cacheKey, wavBuffer);
    return wavBuffer;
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
    res.json({ ok: true, ttsReady: Boolean(ttsAi) });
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

    if (!ttsAi) {
      res.status(503).json({
        error: "Servicio de voz no configurado.",
        fallback: true,
      });
      return;
    }

    const cacheKey = `${sectionId}:${text}`;

    try {
      const wavBuffer = await generateSpanishNarrationWav(cacheKey, text);
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Content-Length", String(wavBuffer.length));
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.status(200).send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      console.error("[TTS] Error generating narration:", message);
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
