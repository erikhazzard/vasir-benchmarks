(function (global) {
  'use strict';

  const AudioEngine = {
    ctx: null,
    enabled: true,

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
    },

    tone(freq, duration, type = 'triangle', volume = 0.06, delay = 0, slideTo = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    play(sound) {
      if (!this.enabled) return;
      switch (sound) {
        case 'cursor':
          // Crisp classic JRPG cursor tick
          this.tone(880, 0.045, 'triangle', 0.045, 0, 1140);
          break;
        case 'confirm':
          // Classic twin crystalline chime
          this.tone(987.77, 0.08, 'sine', 0.055, 0);
          this.tone(1318.51, 0.14, 'triangle', 0.055, 0.055);
          break;
        case 'cancel':
          // Soft descending cancel tone
          this.tone(540, 0.09, 'triangle', 0.05, 0, 310);
          break;
        case 'tab':
          // Subtle page whoosh-chime
          this.tone(660, 0.06, 'sine', 0.04, 0, 880);
          this.tone(990, 0.09, 'sine', 0.03, 0.035);
          break;
        case 'equip':
          // Metallic clink + lock
          this.tone(520, 0.05, 'square', 0.03, 0, 780);
          this.tone(1046.5, 0.11, 'triangle', 0.055, 0.04);
          this.tone(1567.98, 0.14, 'sine', 0.04, 0.08);
          break;
        case 'crystal':
          // Shimmering arpeggio chord
          this.tone(783.99, 0.14, 'sine', 0.045, 0);
          this.tone(1174.66, 0.16, 'sine', 0.045, 0.045);
          this.tone(1567.98, 0.22, 'triangle', 0.04, 0.09);
          break;
        case 'heal':
          // Ascending harp-like Cure shimmer
          [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
            this.tone(f, 0.24, 'sine', 0.042, i * 0.045);
          });
          break;
        case 'job':
          // Fanfare triad
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            this.tone(f, 0.22, 'triangle', 0.048, i * 0.06);
          });
          break;
        case 'hit':
          // Soft spar impact
          this.tone(180, 0.12, 'sawtooth', 0.05, 0, 72);
          this.tone(110, 0.16, 'triangle', 0.06, 0.02, 55);
          break;
        case 'error':
          this.tone(240, 0.09, 'square', 0.04, 0);
          this.tone(190, 0.12, 'square', 0.04, 0.08);
          break;
      }
    }
  };

  global.AetherUI = global.AetherUI || {};
  global.AetherUI.Audio = AudioEngine;
})(window);
