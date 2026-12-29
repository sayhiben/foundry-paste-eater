import {vi} from "vitest";

export function createClipboardItem(entries) {
  return {
    types: Object.keys(entries),
    getType: vi.fn(async type => {
      const value = entries[type];
      if (value instanceof Blob) return value;
      return {
        text: async () => String(value),
        type,
      };
    }),
  };
}

export function createDataTransfer({items = [], files = [], data = {}} = {}) {
  return {
    items,
    files,
    types: Object.keys(data),
    getData: vi.fn(type => data[type] || ""),
  };
}

export function flush() {
  return new Promise(resolve => setTimeout(resolve, 0));
}

export function withMockImage(dimensions = {width: 320, height: 180}) {
  const OriginalImage = globalThis.Image;
  globalThis.Image = class {
    constructor() {
      this.naturalWidth = dimensions.width;
      this.naturalHeight = dimensions.height;
    }

    set src(value) {
      this._src = value;
      queueMicrotask(() => this.onload?.());
    }
  };

  return () => {
    globalThis.Image = OriginalImage;
  };
}

export function mockImageCanvas(png, {width = 4000, height = 3000, transparent = true} = {}) {
  const source = {width, height, close: vi.fn()};
  const verified = {close: vi.fn()};
  const context = {
    drawImage: vi.fn(function() { return this.imageSmoothingEnabled; }),
    createImageData: vi.fn((w, h) => ({width: w, height: h, data: new Uint8ClampedArray(w * h * 4)})),
    putImageData: vi.fn(),
    getImageData: vi.fn(() => ({data: [100, 120, 10, transparent ? 0 : 255]})),
  };
  const decode = vi.fn(async (_file, options) => options ? source : verified);
  vi.stubGlobal("createImageBitmap", decode);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function() {
    return {...context, canvas: this,
      set imageSmoothingQuality(level) { context.imageSmoothingQuality = level; },
    };
  });
  const encoder = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function(done) {
    Object.assign(verified, {width: this.width, height: this.height});
    done(new Blob([png], {type: "image/png"}));
  });
  return {source, verified, context, decode, encoder};
}

export function withRejectingImage() {
  const OriginalImage = globalThis.Image;
  globalThis.Image = class {
    set src(value) {
      this._src = value;
      queueMicrotask(() => this.onerror?.());
    }
  };

  return () => {
    globalThis.Image = OriginalImage;
  };
}

export function withMockVideo(dimensions = {width: 640, height: 360}) {
  const originalCreateElement = document.createElement.bind(document);
  document.createElement = vi.fn(tagName => {
    if (tagName !== "video") return originalCreateElement(tagName);
    return {
      preload: "",
      muted: false,
      playsInline: false,
      videoWidth: dimensions.width,
      videoHeight: dimensions.height,
      pause: vi.fn(),
      removeAttribute: vi.fn(),
      load: vi.fn(),
      set src(value) {
        this._src = value;
        queueMicrotask(() => {
          this.onloadedmetadata?.();
          this.onloadeddata?.();
        });
      },
    };
  });

  return () => {
    document.createElement = originalCreateElement;
  };
}

export function setInputClickBehavior(callback) {
  const originalClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function click() {
    callback(this);
  };
  return () => {
    HTMLInputElement.prototype.click = originalClick;
  };
}
