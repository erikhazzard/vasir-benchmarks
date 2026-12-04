// Web Audio API Synthesizer for Classic Final Fantasy Menu Chimes
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.masterGain = null;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.22;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.init();
        this.playConfirm();
      }
      return this.enabled;
    }

    playTone(freq, startTime, duration, type = 'triangle', volume = 0.35, slideTo = null) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, startTime + duration);
      }

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.01);
    }

    // Classic crisp FF cursor tick
    playCursor() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.playTone(1318.5, now, 0.055, 'triangle', 0.24); // E6
      this.playTone(2637.0, now, 0.04, 'sine', 0.10);      // E7 harmonic shimmer
    }

    // Classic rising fifth crystal confirm chime
    playConfirm() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.playTone(1046.5, now, 0.09, 'triangle', 0.32);         // C6
      this.playTone(1567.98, now + 0.048, 0.18, 'triangle', 0.36); // G6
      this.playTone(2093.0, now + 0.048, 0.22, 'sine', 0.14);      // C7 overtone
    }

    // Classic two-note cancel / back sound
    playCancel() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.playTone(987.77, now, 0.07, 'triangle', 0.28);         // B5
      this.playTone(659.25, now + 0.045, 0.14, 'triangle', 0.28);  // E5
    }

    // Error / unavailable buzz
    playError() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.playTone(196.0, now, 0.08, 'sawtooth', 0.18);
      this.playTone(185.0, now + 0.06, 0.12, 'sawtooth', 0.18);
    }

    // Metallic latch + crystal harmonic for equipping gear / materia
    playEquip() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.playTone(587.33, now, 0.06, 'square', 0.12);            // D5 click
      this.playTone(1174.66, now + 0.03, 0.12, 'triangle', 0.3);   // D6
      this.playTone(1760.0, now + 0.075, 0.24, 'sine', 0.28);      // A6
      this.playTone(2349.32, now + 0.11, 0.28, 'sine', 0.16);       // D7
    }

    // Cure / Potion restorative shimmer arpeggio
    playHeal() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
      notes.forEach((n, idx) => {
        this.playTone(n, now + idx * 0.055, 0.28, 'sine', 0.24);
        this.playTone(n * 1.5, now + idx * 0.055 + 0.02, 0.2, 'triangle', 0.08);
      });
    }

    // Crystarium node unlock / Limit Break resonance
    playCrystalUnlock() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
      chord.forEach((n, idx) => {
        this.playTone(n, now + idx * 0.045, 0.42 - idx * 0.02, 'triangle', 0.22);
      });
    }
  }

  window.FFSound = new SoundEngine();
})();
