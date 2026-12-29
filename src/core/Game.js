import { InputManager } from "./InputManager.js";
import { AudioManager } from "./AudioManager.js";
import { AssetManager } from "./AssetManager.js";
import { SceneManager } from "./SceneManager.js";

export class Game {
  constructor(canvas, { width = 960, height = 540 } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = width;
    this.height = height;

    this.input = new InputManager();
    this.audio = new AudioManager();
    this.assets = new AssetManager();
    this.scenes = new SceneManager(this);

    this.fixedDt = 1 / 60;
    this.maxFrameDt = 0.05;
    this.accumulator = 0;
    this.lastTime = 0;
    this.rafId = null;
    this.running = false;

    this._loop = this._loop.bind(this);
    this._setupCanvas();
  }

  _setupCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start(initialScene) {
    if (this.running) return;
    this.running = true;
    this.scenes.switch(initialScene);
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.input.destroy();
  }

  _loop(now) {
    if (!this.running) return;

    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const frameDt = Math.min(Math.max(rawDt, 0), this.maxFrameDt);

    this.accumulator += frameDt;
    while (this.accumulator >= this.fixedDt) {
      if (this.input.wasPressed("KeyM")) {
        this.audio.toggleMute();
      }
      this.scenes.update(this.fixedDt);
      this.input.endFrame();
      this.accumulator -= this.fixedDt;
    }

    this.ctx.clearRect(0, 0, this.width, this.height);
    this.scenes.render(this.ctx);

    this.rafId = requestAnimationFrame(this._loop);
  }
}
