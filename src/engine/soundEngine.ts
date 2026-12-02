class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private soundEnabled: boolean = true;

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.ctx && !this.noiseBuffer) {
      // Pre-generate 60ms white noise buffer for crisp mechanical switch transients
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.06);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
  }

  public setEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  public isEnabled(): boolean {
    return this.soundEnabled;
  }

  /**
   * Realistic mechanical keyboard switch sound (tactile snap + PBT housing thock)
   */
  public playKeyClick() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const pitchJitter = 0.94 + Math.random() * 0.12; // Subtle organic variation per key

      // 1. Tactile plastic snap (bandpass-filtered noise burst)
      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(2700 * pitchJitter, now);
        bandpass.Q.setValueAtTime(1.8, now);

        const snapGain = this.ctx.createGain();
        snapGain.gain.setValueAtTime(0.28, now);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);

        noise.connect(bandpass);
        bandpass.connect(snapGain);
        snapGain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + 0.018);
      }

      // 2. Deep housing "thock" resonance (bottom-out impact)
      const thockOsc = this.ctx.createOscillator();
      const thockFilter = this.ctx.createBiquadFilter();
      const thockGain = this.ctx.createGain();

      thockOsc.type = 'sine';
      thockOsc.frequency.setValueAtTime(240 * pitchJitter, now);
      thockOsc.frequency.exponentialRampToValueAtTime(95 * pitchJitter, now + 0.032);

      thockFilter.type = 'lowpass';
      thockFilter.frequency.setValueAtTime(650, now);

      thockGain.gain.setValueAtTime(0.22, now);
      thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);

      thockOsc.connect(thockFilter);
      thockFilter.connect(thockGain);
      thockGain.connect(this.ctx.destination);

      thockOsc.start(now);
      thockOsc.stop(now + 0.038);
    } catch {
      // Ignore audio context autoplay errors
    }
  }

  /**
   * Gentle error sound when wrong key is pressed
   */
  public playError() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, this.ctx.currentTime);
      osc.frequency.setValueAtTime(140, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    } catch {
      // Ignore
    }
  }

  /**
   * Joyful victory chords when a lesson or test completes
   */
  public playSuccess() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + index * 0.08);

        gain.gain.setValueAtTime(0, this.ctx.currentTime + index * 0.08);
        gain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + index * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + index * 0.08 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + index * 0.08);
        osc.stop(this.ctx.currentTime + index * 0.08 + 0.35);
      });
    } catch {
      // Ignore
    }
  }
}

export const soundEngine = new SoundEngine();

