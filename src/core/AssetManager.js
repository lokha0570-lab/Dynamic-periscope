export class AssetManager {
  constructor() {
    this.images = new Map();
    this.data = new Map();
    this.total = 0;
    this.loaded = 0;
  }

  get progress() {
    if (this.total === 0) return 1;
    return this.loaded / this.total;
  }

  loadImage(key, src) {
    this.total += 1;
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(key, img);
        this.loaded += 1;
        resolve(img);
      };
      img.onerror = (err) => {
        this.loaded += 1;
        reject(new Error(`Failed to load image "${key}" from ${src}: ${err}`));
      };
      img.src = src;
    });
  }

  loadJSON(key, src) {
    this.total += 1;
    return fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        this.data.set(key, json);
        this.loaded += 1;
        return json;
      });
  }

  /**
   * Preload a manifest of { images: [{ key, src }], json: [{ key, src }] }.
   */
  async preload(manifest = {}) {
    const tasks = [];
    for (const item of manifest.images || []) {
      tasks.push(this.loadImage(item.key, item.src));
    }
    for (const item of manifest.json || []) {
      tasks.push(this.loadJSON(item.key, item.src));
    }
    await Promise.allSettled(tasks);
  }

  getImage(key) {
    return this.images.get(key) || null;
  }

  getData(key) {
    return this.data.get(key) || null;
  }
}
