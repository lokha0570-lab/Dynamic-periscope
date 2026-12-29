export class InputManager {
  constructor() {
    this.held = new Set();
    this.justPressed = new Set();
    this.justReleased = new Set();

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);

    window.addEventListener("keydown", this._onKeyDown, { passive: false });
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);
  }

  _handleKeyDown(e) {
    const code = e.code;
    if (
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight" ||
      code === "Space"
    ) {
      e.preventDefault();
    }

    if (!this.held.has(code)) {
      this.justPressed.add(code);
    }
    this.held.add(code);
  }

  _handleKeyUp(e) {
    const code = e.code;
    this.held.delete(code);
    this.justReleased.add(code);
  }

  _handleBlur() {
    this.held.clear();
    this.justPressed.clear();
    this.justReleased.clear();
  }

  isDown(codes) {
    if (Array.isArray(codes)) {
      return codes.some((c) => this.held.has(c));
    }
    return this.held.has(codes);
  }

  wasPressed(codes) {
    if (Array.isArray(codes)) {
      return codes.some((c) => this.justPressed.has(c));
    }
    return this.justPressed.has(codes);
  }

  wasReleased(codes) {
    if (Array.isArray(codes)) {
      return codes.some((c) => this.justReleased.has(c));
    }
    return this.justReleased.has(codes);
  }

  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
  }

  destroy() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onBlur);
  }
}
