export class SceneManager {
  constructor(game) {
    this.game = game;
    this.scenes = new Map();
    this.stack = [];
  }

  register(name, scene) {
    this.scenes.set(name, scene);
    scene.game = this.game;
  }

  get current() {
    return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
  }

  /** Replace the entire scene stack with a single scene. */
  switch(name, params = {}) {
    const next = this.scenes.get(name);
    if (!next) {
      throw new Error(`Scene "${name}" is not registered.`);
    }
    while (this.stack.length > 0) {
      const top = this.stack.pop();
      if (top.exit) top.exit();
    }
    this.stack.push(next);
    if (next.enter) next.enter(params);
  }

  /** Push an overlay scene (e.g. PauseScene) on top of the active scene. */
  push(name, params = {}) {
    const next = this.scenes.get(name);
    if (!next) {
      throw new Error(`Scene "${name}" is not registered.`);
    }
    this.stack.push(next);
    if (next.enter) next.enter(params);
  }

  /** Pop the top overlay scene and return to the scene underneath. */
  pop() {
    if (this.stack.length === 0) return;
    const top = this.stack.pop();
    if (top.exit) top.exit();
  }

  update(dt) {
    const top = this.current;
    if (top && top.update) {
      top.update(dt);
    }
  }

  render(ctx) {
    // Render scenes from bottom to top so overlays can draw over paused gameplay.
    for (const scene of this.stack) {
      if (scene.render) {
        scene.render(ctx);
      }
    }
  }
}
