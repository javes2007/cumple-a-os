export type VoiceStatus = "idle" | "loading" | "playing" | "paused" | "ended";

type StatusListener = (status: VoiceStatus) => void;

class SpanishVoiceEngine {
  private audioEl: HTMLAudioElement | null = null;
  private clientCache = new Map<string, string>(); // key -> ObjectURL
  private inflightFetches = new Map<string, Promise<string | null>>();

  private status: VoiceStatus = "idle";
  private muted = false;
  private activeRunId = 0;
  private activeSectionId: string | null = null;
  private activeText: string | null = null;
  private usingSpeechSynthesis = false;
  private currentAbort: AbortController | null = null;
  private listeners = new Set<StatusListener>();
  private serverTtsBlockedUntil = 0;

  constructor() {
    if (typeof window !== "undefined") {
      this.audioEl = new Audio();
      this.audioEl.preload = "auto";
      this.audioEl.addEventListener("ended", () => {
        if (!this.usingSpeechSynthesis) {
          this.setStatus("ended");
        }
      });
      this.audioEl.addEventListener("pause", () => {
        if (
          !this.usingSpeechSynthesis &&
          this.status === "playing" &&
          !this.audioEl?.ended
        ) {
          this.setStatus("paused");
        }
      });
      this.audioEl.addEventListener("play", () => {
        if (!this.usingSpeechSynthesis) {
          this.setStatus("playing");
        }
      });

      // Warm up SpeechSynthesis voice list early so voices are ready if fallback is needed
      if ("speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
      }
    }
  }

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setStatus(next: VoiceStatus) {
    this.status = next;
    this.listeners.forEach((fn) => fn(next));
  }

  public getStatus(): VoiceStatus {
    return this.status;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.audioEl) {
      this.audioEl.muted = muted;
    }
    if (
      muted &&
      this.usingSpeechSynthesis &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.cancel();
      this.setStatus("paused");
    } else if (
      !muted &&
      this.usingSpeechSynthesis &&
      this.status === "paused" &&
      this.activeSectionId &&
      this.activeText
    ) {
      void this.playSection(this.activeSectionId, this.activeText);
    }
  }

  public stop() {
    this.activeRunId++;
    if (this.currentAbort) {
      this.currentAbort.abort();
      this.currentAbort = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      try {
        this.audioEl.currentTime = 0;
      } catch {
        // Ignore seek error before metadata
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    this.usingSpeechSynthesis = false;
    this.setStatus("idle");
  }

  private async fetchAudioUrl(
    sectionId: string,
    text: string,
    signal?: AbortSignal
  ): Promise<string | null> {
    const key = `${sectionId}:${text}`;
    const cached = this.clientCache.get(key);
    if (cached) return cached;

    // Skip server call if we already hit a rate limit / unavailable cooldown
    if (Date.now() < this.serverTtsBlockedUntil) {
      return null;
    }

    const existing = this.inflightFetches.get(key);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sectionId, text }),
          signal,
        });
        if (!res.ok) {
          if (res.status === 429 || res.status === 503) {
            this.serverTtsBlockedUntil = Date.now() + 10 * 60 * 1000;
          }
          return null;
        }
        const blob = await res.blob();
        if (!blob || blob.size < 100) {
          return null;
        }
        const url = URL.createObjectURL(blob);
        this.clientCache.set(key, url);
        return url;
      } catch {
        return null;
      } finally {
        this.inflightFetches.delete(key);
      }
    })();

    this.inflightFetches.set(key, promise);
    return promise;
  }

  public prefetch(sectionId: string, text: string) {
    if (Date.now() >= this.serverTtsBlockedUntil) {
      void this.fetchAudioUrl(sectionId, text);
    }
  }

  private pickBestSpanishMasculineVoice(): SpeechSynthesisVoice | null {
    if (typeof window === "undefined" || !("speechSynthesis" in window))
      return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const spanishVoices = voices.filter((v) =>
      v.lang.toLowerCase().startsWith("es")
    );
    if (!spanishVoices.length) return null;

    // Prefer an explicitly masculine Spanish voice when the device exposes one.
    const preferredMaleKeywords = [
      "jorge", "diego", "carlos", "pablo", "raul", "raúl", "miguel",
      "alvaro", "álvaro", "alonso", "sebastian", "sebastián", "mateo",
      "tomas", "tomás", "enrique", "male", "masculino", "hombre",
    ];

    for (const kw of preferredMaleKeywords) {
      const match = spanishVoices.find((v) =>
        v.name.toLowerCase().includes(kw)
      );
      if (match) return match;
    }

    // Prefer Latin-American Spanish for this birthday message. Browser voice
    // metadata does not reliably expose gender, so avoid guessing from labels
    // such as "Google" or "natural".
    return (
      spanishVoices.find((v) => v.lang.toLowerCase() === "es-co") ??
      spanishVoices.find((v) => v.lang.toLowerCase() === "es-mx") ??
      spanishVoices.find((v) => v.lang.toLowerCase() === "es-us") ??
      spanishVoices[0]
    );
  }

  private playWithSpeechSynthesis(text: string, runId: number) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      this.setStatus("ended");
      return;
    }

    window.speechSynthesis.cancel();
    this.usingSpeechSynthesis = true;

    if (this.muted) {
      this.setStatus("paused");
      return;
    }

    const speakNow = () => {
      if (this.activeRunId !== runId) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-CO";
      utterance.rate = 0.94;
      utterance.pitch = 0.82;
      utterance.volume = 1;

      const voice = this.pickBestSpanishMasculineVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }

      utterance.onstart = () => {
        if (this.activeRunId === runId) {
          this.setStatus("playing");
        }
      };
      utterance.onend = () => {
        if (this.activeRunId === runId) {
          this.setStatus("ended");
        }
      };
      utterance.onerror = () => {
        if (this.activeRunId === runId) {
          this.setStatus("ended");
        }
      };

      this.setStatus("playing");
      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      let spoken = false;
      const onVoices = () => {
        if (spoken) return;
        spoken = true;
        window.speechSynthesis.removeEventListener("voiceschanged", onVoices);
        speakNow();
      };
      window.speechSynthesis.addEventListener("voiceschanged", onVoices);
      window.setTimeout(() => {
        if (!spoken) {
          spoken = true;
          window.speechSynthesis.removeEventListener("voiceschanged", onVoices);
          speakNow();
        }
      }, 250);
    } else {
      speakNow();
    }
  }

  public async playSection(sectionId: string, text: string): Promise<void> {
    this.stop();
    const runId = this.activeRunId;
    this.activeSectionId = sectionId;
    this.activeText = text;
    this.setStatus("loading");

    const controller = new AbortController();
    this.currentAbort = controller;

    const audioUrl = await this.fetchAudioUrl(
      sectionId,
      text,
      controller.signal
    );
    if (this.activeRunId !== runId) {
      return;
    }

    if (audioUrl && this.audioEl) {
      this.usingSpeechSynthesis = false;
      this.audioEl.src = audioUrl;
      this.audioEl.muted = this.muted;
      this.audioEl.currentTime = 0;

      try {
        await this.audioEl.play();
        if (this.activeRunId === runId) {
          this.setStatus("playing");
        }
        return;
      } catch {
        if (this.activeRunId !== runId) return;
        this.setStatus("paused");
        return;
      }
    }

    this.playWithSpeechSynthesis(text, runId);
  }

  public async togglePlayPause(): Promise<void> {
    if (!this.activeSectionId || !this.activeText) return;

    if (
      this.usingSpeechSynthesis &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      if (this.status === "playing") {
        window.speechSynthesis.pause();
        this.setStatus("paused");
      } else if (this.status === "paused") {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          this.setStatus("playing");
        } else {
          await this.playSection(this.activeSectionId, this.activeText);
        }
      } else {
        await this.playSection(this.activeSectionId, this.activeText);
      }
      return;
    }

    if (!this.audioEl) return;

    if (this.status === "playing") {
      this.audioEl.pause();
      this.setStatus("paused");
    } else if (this.status === "paused") {
      try {
        await this.audioEl.play();
        this.setStatus("playing");
      } catch {
        await this.playSection(this.activeSectionId, this.activeText);
      }
    } else if (this.status === "ended" || this.status === "idle") {
      await this.replay();
    }
  }

  public async replay(): Promise<void> {
    if (!this.activeSectionId || !this.activeText) return;

    if (!this.usingSpeechSynthesis && this.audioEl && this.audioEl.src) {
      this.audioEl.currentTime = 0;
      this.audioEl.muted = this.muted;
      try {
        await this.audioEl.play();
        this.setStatus("playing");
        return;
      } catch {
        // Fall through to full playSection
      }
    }
    await this.playSection(this.activeSectionId, this.activeText);
  }
}

export const voiceEngine = new SpanishVoiceEngine();
