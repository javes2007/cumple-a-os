// Emotional felt-piano + atmospheric ambient pad engine using Web Audio API.
// Starts strictly upon user interaction to comply with browser autoplay policies.

interface ChordStep {
  bass: number;
  pad: number[];
  arpeggio: number[];
}

// Tender, warm progression in D Major (Dmaj9 -> A/C# -> Bm7 -> Gmaj7 -> Em7 -> A7sus4 -> Dmaj7 -> A/C#)
const CHORD_PROGRESSION: ChordStep[] = [
  {
    // Dmaj9
    bass: 146.83, // D3
    pad: [220.0, 277.18, 329.63], // A3, C#4, E4
    arpeggio: [293.66, 369.99, 440.0, 554.37, 659.25, 554.37, 440.0, 369.99],
  },
  {
    // A/C#
    bass: 138.59, // C#3
    pad: [220.0, 277.18, 329.63],
    arpeggio: [277.18, 329.63, 440.0, 554.37, 659.25, 554.37, 440.0, 329.63],
  },
  {
    // Bm7
    bass: 123.47, // B2
    pad: [246.94, 293.66, 369.99], // B3, D4, F#4
    arpeggio: [293.66, 369.99, 440.0, 587.33, 659.25, 587.33, 440.0, 369.99],
  },
  {
    // Gmaj7
    bass: 98.0, // G2
    pad: [196.0, 246.94, 293.66], // G3, B3, D4
    arpeggio: [246.94, 293.66, 369.99, 493.88, 587.33, 493.88, 369.99, 293.66],
  },
  {
    // Em9
    bass: 82.41, // E2
    pad: [196.0, 246.94, 293.66],
    arpeggio: [246.94, 329.63, 369.99, 493.88, 587.33, 493.88, 369.99, 329.63],
  },
  {
    // A7sus4 -> A
    bass: 110.0, // A2
    pad: [220.0, 293.66, 329.63],
    arpeggio: [277.18, 329.63, 440.0, 554.37, 659.25, 554.37, 440.0, 329.63],
  },
];

class AmbientPianoEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;

  private isPlaying = false;
  private userEnabled = true;
  private volume = 0.42;
  private isDucked = false;

  private schedulerTimer: number | null = null;
  private stepIndex = 0;
  private chordIndex = 0;
  private celebrationMode = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      this.masterGain = master;

      const dry = ctx.createGain();
      dry.gain.value = 0.68;
      dry.connect(master);
      this.dryGain = dry;

      const wet = ctx.createGain();
      wet.gain.value = 0.48;
      this.wetGain = wet;

      const convolver = ctx.createConvolver();
      convolver.buffer = this.createHallImpulse(ctx, 3.2, 2.4);
      convolver.connect(wet);
      wet.connect(master);
      this.convolver = convolver;
    }
    return this.ctx;
  }

  private createHallImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        // Smooth filtered noise tail
        channelData[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    return impulse;
  }

  private updateGain(rampSeconds = 0.6) {
    if (!this.ctx || !this.masterGain) return;
    const target =
      this.isPlaying && this.userEnabled
        ? this.volume * (this.isDucked ? 0.36 : 1) * 0.65
        : 0;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + rampSeconds);
  }

  private playFeltPianoNote(freq: number, time: number, duration: number, velocity = 0.24) {
    if (!this.ctx || !this.dryGain || !this.convolver) return;

    const noteGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(freq * 4.5, 2800), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 380), time + duration * 0.8);

    // Warm fundamental + gentle octave/third partial for felt-piano timbre
    const osc1 = this.ctx.createOscillator();
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, time);

    const osc2 = this.ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, time);
    osc2.detune.setValueAtTime(3.5, time);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.22, time);

    const osc3 = this.ctx.createOscillator();
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq, time);
    osc3.detune.setValueAtTime(-2.5, time);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    osc3.connect(filter);

    filter.connect(noteGain);
    noteGain.connect(this.dryGain);
    noteGain.connect(this.convolver);

    noteGain.gain.setValueAtTime(0.0001, time);
    noteGain.gain.linearRampToValueAtTime(velocity, time + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.42, time + duration * 0.35);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.start(time);
    osc2.start(time);
    osc3.start(time);

    osc1.stop(time + duration + 0.05);
    osc2.stop(time + duration + 0.05);
    osc3.stop(time + duration + 0.05);
  }

  private playAtmosphericPad(freqs: number[], time: number, duration: number) {
    if (!this.ctx || !this.convolver || !this.dryGain) return;

    const padGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(720, time);

    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime((idx - 1) * 4, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.2);
    });

    filter.connect(padGain);
    padGain.connect(this.convolver);
    padGain.connect(this.dryGain);

    padGain.gain.setValueAtTime(0.0001, time);
    padGain.gain.linearRampToValueAtTime(0.055, time + duration * 0.35);
    padGain.gain.linearRampToValueAtTime(0.0001, time + duration);
  }

  private tick = () => {
    if (!this.ctx || !this.isPlaying || !this.userEnabled) return;
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    const chord = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];
    const now = this.ctx.currentTime + 0.06;

    // On beat 0 of each 8-step measure, play warm bass + atmospheric pad
    if (this.stepIndex === 0) {
      this.playFeltPianoNote(chord.bass, now, 4.6, 0.22);
      this.playAtmosphericPad(chord.pad, now, 5.2);
    }

    // Gentle arpeggiated felt piano note
    const arpFreq = chord.arpeggio[this.stepIndex % chord.arpeggio.length];
    const humanVelocity = 0.14 + (this.stepIndex % 2 === 0 ? 0.035 : 0.01);
    this.playFeltPianoNote(arpFreq, now, 2.8, humanVelocity);

    // Subtle celebratory high shimmer bell on step 4 during the birthday celebration
    if (this.celebrationMode && (this.stepIndex === 2 || this.stepIndex === 6)) {
      this.playFeltPianoNote(arpFreq * 2, now + 0.12, 2.4, 0.065);
    }

    this.stepIndex++;
    if (this.stepIndex >= 8) {
      this.stepIndex = 0;
      this.chordIndex = (this.chordIndex + 1) % CHORD_PROGRESSION.length;
    }
  };

  public async start(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        // Ignore if blocked before gesture
      }
    }

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.stepIndex = 0;
      this.chordIndex = 0;
      this.tick();
      this.schedulerTimer = window.setInterval(this.tick, 680);
    }
    this.updateGain(1.4);
  }

  public setEnabled(enabled: boolean) {
    this.userEnabled = enabled;
    if (enabled && !this.isPlaying) {
      void this.start();
    } else {
      this.updateGain(0.5);
    }
  }

  public getEnabled(): boolean {
    return this.userEnabled;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.updateGain(0.15);
  }

  public getVolume(): number {
    return this.volume;
  }

  public setDucked(ducked: boolean) {
    if (this.isDucked === ducked) return;
    this.isDucked = ducked;
    this.updateGain(0.55);
  }

  public setCelebrationMode(celebration: boolean) {
    this.celebrationMode = celebration;
  }

  public destroy() {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.isPlaying = false;
  }
}

export const musicEngine = new AmbientPianoEngine();
