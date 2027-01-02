/**
 * Synthesized JRPG Crystal UI Audio Engine (Web Audio API)
 * Inspired by classic Final Fantasy menu chimes — zero external assets required.
 */
(function () {
  class FFAudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.lastCursorTime = 0;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freq, startOffset, duration, type = 'triangle', peakGain = 0.08, endFreq = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    cursor() {
      const nowMs = performance.now();
      if (nowMs - this.lastCursorTime < 45) return;
      this.lastCursorTime = nowMs;
      this.tone(1174.66, 0, 0.055, 'triangle', 0.055, 1396.91);
      this.tone(1760, 0.015, 0.045, 'sine', 0.03);
    }

    confirm() {
      this.tone(880, 0, 0.09, 'triangle', 0.07);
      this.tone(1318.51, 0.045, 0.14, 'sine', 0.075);
      this.tone(1760, 0.085, 0.18, 'sine', 0.045);
    }

    cancel() {
      this.tone(440, 0, 0.07, 'triangle', 0.06, 330);
      this.tone(311.13, 0.05, 0.1, 'sine', 0.05, 246.94);
    }

    equip() {
      this.tone(659.25, 0, 0.06, 'sawtooth', 0.03, 987.77);
      this.tone(1046.5, 0.04, 0.12, 'triangle', 0.07);
      this.tone(1567.98, 0.085, 0.22, 'sine', 0.06);
    }

    materia() {
      // Crystalline glassy harmonic triad
      [1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, i) => {
        this.tone(freq, i * 0.032, 0.24, 'sine', 0.052 - i * 0.006);
      });
    }

    heal() {
      // Iconic ascending harp Cure chime
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
      notes.forEach((n, idx) => {
        this.tone(n, idx * 0.045, 0.34, 'sine', 0.055);
      });
    }

    limit() {
      // Dramatic overdrive crystal chord swell
      [293.66, 440, 587.33, 880, 1174.66, 1760].forEach((freq, i) => {
        this.tone(freq, i * 0.038, 0.55, i < 2 ? 'sawtooth' : 'sine', i < 2 ? 0.032 : 0.055);
      });
    }

    error() {
      this.tone(195, 0, 0.09, 'square', 0.04, 165);
      this.tone(165, 0.095, 0.12, 'square', 0.035, 145);
    }
  }

  window.FFAudio = new FFAudioEngine();
})();
