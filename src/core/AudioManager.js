export class AudioManager {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.ambienceGain = null;
    this.ambienceStarted = false;
    this.moveOsc = null;
    this.moveGain = null;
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
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(this.muted ? 0 : 0.08, this.ctx.currentTime, 0.08);
    }
    if (this.moveGain && this.ctx && this.muted) {
      this.moveGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  /** Continuous low-frequency underwater facility ambience (synthesized, zero external files). */
  startAmbience() {
    const ctx = this._ensureContext();
    if (!ctx || this.ambienceStarted) {
      if (this.ambienceGain && ctx) {
        this.ambienceGain.gain.setTargetAtTime(this.muted ? 0 : 0.08, ctx.currentTime, 0.15);
      }
      return;
    }

    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;

    const gain = ctx.createGain();
    gain.gain.value = this.muted ? 0 : 0.08;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    // Subtle deep facility drone
    const drone = ctx.createOscillator();
    drone.type = "sine";
    drone.frequency.value = 54;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.03;
    drone.connect(droneGain);
    droneGain.connect(gain);
    drone.start();

    this.ambienceGain = gain;
    this.ambienceStarted = true;
  }

  /** Continuous propeller/thruster hum modulated by normalized player speed (0..1). */
  updateMovementSound(speedRatio = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") {
      if (this.moveGain && this.ctx) {
        this.moveGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return;
    }

    if (!this.moveOsc) {
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = 62;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 210;

      const gain = this.ctx.createGain();
      gain.gain.value = 0;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();

      this.moveOsc = osc;
      this.moveGain = gain;
    }

    const clamped = Math.max(0, Math.min(1, speedRatio));
    const targetFreq = 58 + clamped * 56;
    const targetVol = clamped > 0.04 ? 0.015 + clamped * 0.065 : 0;

    this.moveOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.06);
    this.moveGain.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.06);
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
