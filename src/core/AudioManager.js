export class AudioManager {
  constructor() {
    this.muted = false;
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, duration = 0.12, type = "sine", volume = 0.15 } = {}) {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this.playTone({ freq: 240, endFreq: 520, duration: 0.14, type: "triangle", volume: 0.16 });
  }

  playCoin() {
    this.playTone({ freq: 880, endFreq: 1320, duration: 0.12, type: "sine", volume: 0.14 });
  }

  playHit() {
    this.playTone({ freq: 180, endFreq: 60, duration: 0.22, type: "sawtooth", volume: 0.15 });
  }

  playWin() {
    this.playTone({ freq: 523, endFreq: 784, duration: 0.18, type: "triangle", volume: 0.16 });
    setTimeout(() => {
      this.playTone({ freq: 659, endFreq: 1046, duration: 0.26, type: "triangle", volume: 0.16 });
    }, 120);
  }

  playClick() {
    this.playTone({ freq: 600, endFreq: 400, duration: 0.06, type: "square", volume: 0.06 });
  }
}
