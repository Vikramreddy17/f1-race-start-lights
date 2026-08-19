/**
 * Web Audio API Synthesizer for F1 Race Start System
 * Generates non-blocking synth audio for beeps, engine revs, and start signal
 */

class F1AudioEngine {
  private ctx: AudioContext | null = null;
  private revOscillator: OscillatorNode | null = null;
  private revGain: GainNode | null = null;
  private revFilter: BiquadFilterNode | null = null;
  private isRevving = false;

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // High pitch short beep for sequential light turn on
  public playBeep(volume = 0.5): void {
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 tone
      osc.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(volume * 0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // Engine revving sound synthesized using low frequency saw wave + filter mod during ALL_ON phase
  public startEngineRev(volume = 0.5): void {
    try {
      if (this.isRevving) return;
      const ctx = this.getContext();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(80, ctx.currentTime); // Deep V10 idle idle/rev

      // Modulate pitch up and down for revbing effect
      const now = ctx.currentTime;
      osc.frequency.linearRampToValueAtTime(180, now + 0.3);
      osc.frequency.linearRampToValueAtTime(130, now + 0.7);
      osc.frequency.linearRampToValueAtTime(240, now + 1.2);
      osc.frequency.linearRampToValueAtTime(190, now + 1.8);
      osc.frequency.linearRampToValueAtTime(280, now + 2.5);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, now);
      filter.frequency.linearRampToValueAtTime(1200, now + 1.5);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(volume * 0.35, now + 0.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();

      this.revOscillator = osc;
      this.revGain = gain;
      this.revFilter = filter;
      this.isRevving = true;
    } catch (e) {
      console.warn('Engine audio error:', e);
    }
  }

  public stopEngineRev(): void {
    if (!this.isRevving || !this.ctx || !this.revGain) return;
    try {
      const now = this.ctx.currentTime;
      this.revGain.gain.linearRampToValueAtTime(0.001, now + 0.05);
      setTimeout(() => {
        if (this.revOscillator) {
          try { this.revOscillator.stop(); } catch { /* ignore */ }
          this.revOscillator.disconnect();
          this.revOscillator = null;
        }
        this.isRevving = false;
      }, 60);
    } catch (e) {
      console.warn('Stop engine error:', e);
      this.isRevving = false;
    }
  }

  // Lights Out / GO signal high energetic trumpet tone
  public playGoSignal(volume = 0.5): void {
    try {
      this.stopEngineRev();
      const ctx = this.getContext();

      // Dual tone for race start signal
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'square';

      osc1.frequency.setValueAtTime(1200, ctx.currentTime);
      osc2.frequency.setValueAtTime(1800, ctx.currentTime);

      gain.gain.setValueAtTime(volume * 0.45, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.42);
      osc2.stop(ctx.currentTime + 0.42);
    } catch (e) {
      console.warn('Go signal audio error:', e);
    }
  }
}

export const audioSynth = new F1AudioEngine();
