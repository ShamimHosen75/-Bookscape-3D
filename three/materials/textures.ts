import * as THREE from "three";

/**
 * Texture utilities: a shared loading manager (drives the loading screen),
 * a texture cache so every book image is decoded once, and small procedural
 * canvas textures (paper edges, oak floor, glows, soft shadows).
 */

export const loadingManager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(loadingManager);
const lazyLoader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();

let maxAnisotropy = 4;
export const setMaxAnisotropy = (value: number) => {
  maxAnisotropy = Math.min(8, value);
};

const prepare = (texture: THREE.Texture) => {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
};

/** Returns a cached texture immediately; it fills in once decoded. */
export const getTexture = (url: string, lazy = false) => {
  const cached = cache.get(url);
  if (cached) return cached;
  const texture = prepare((lazy ? lazyLoader : loader).load(url));
  cache.set(url, texture);
  return texture;
};

const canvasTexture = (width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void, srgb = true) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
};

const memo = <T,>(factory: () => T) => {
  let value: T | null = null;
  return () => (value ??= factory());
};

/** Fine horizontal lines that read as the stacked page edges of a book. */
export const getPagesTexture = memo(() =>
  canvasTexture(64, 256, (ctx) => {
    ctx.fillStyle = "#F3EEE2";
    ctx.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 2) {
      ctx.fillStyle = `rgba(120,105,80,${0.05 + Math.random() * 0.1})`;
      ctx.fillRect(0, y, 64, 1);
    }
  }),
);

/** Light oak plank floor. */
export const getFloorTexture = memo(() => {
  const texture = canvasTexture(1024, 1024, (ctx) => {
    ctx.fillStyle = "#D9C3A1";
    ctx.fillRect(0, 0, 1024, 1024);
    const plankH = 128;
    for (let row = 0; row < 1024 / plankH; row += 1) {
      let x = -Math.random() * 400;
      while (x < 1024) {
        const length = 360 + Math.random() * 420;
        const tone = 190 + Math.random() * 30;
        ctx.fillStyle = `rgb(${tone + 22},${tone},${tone - 34})`;
        ctx.fillRect(x, row * plankH, length, plankH);
        for (let g = 0; g < 26; g += 1) {
          ctx.strokeStyle = `rgba(120,85,50,${0.04 + Math.random() * 0.07})`;
          ctx.lineWidth = 1 + Math.random() * 2;
          ctx.beginPath();
          const gy = row * plankH + Math.random() * plankH;
          ctx.moveTo(x, gy);
          ctx.bezierCurveTo(x + length * 0.3, gy + (Math.random() - 0.5) * 12, x + length * 0.6, gy + (Math.random() - 0.5) * 12, x + length, gy);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(90,65,40,0.35)";
        ctx.fillRect(x, row * plankH, 2, plankH);
        x += length;
      }
      ctx.fillStyle = "rgba(90,65,40,0.3)";
      ctx.fillRect(0, row * plankH, 1024, 2);
    }
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
});

/**
 * Additive LED light spill: bright at the top edge, fading downwards and
 * towards both ends. Opaque black-to-white so it can be blended additively.
 */
export const getGlowTexture = memo(() =>
  canvasTexture(
    128,
    128,
    (ctx) => {
      const image = ctx.createImageData(128, 128);
      for (let y = 0; y < 128; y += 1) {
        const t = y / 127;
        const vertical = Math.pow(1 - t, 2.4) * 0.85 + Math.exp(-t * 26) * 0.4;
        for (let x = 0; x < 128; x += 1) {
          const u = x / 127;
          const edge = Math.min(1, Math.min(u, 1 - u) / 0.1);
          const horizontal = edge * edge * (3 - 2 * edge);
          const value = Math.min(255, Math.round(vertical * horizontal * 255));
          const offset = (y * 128 + x) * 4;
          image.data[offset] = value;
          image.data[offset + 1] = value;
          image.data[offset + 2] = value;
          image.data[offset + 3] = 255;
        }
      }
      ctx.putImageData(image, 0, 0);
    },
    false,
  ),
);

/** Blurred rectangle used as a soft drop shadow behind floating objects. */
export const getSoftShadowTexture = memo(() =>
  canvasTexture(
    128,
    128,
    (ctx) => {
      ctx.filter = "blur(14px)";
      ctx.fillStyle = "rgba(0,0,0,1)";
      ctx.fillRect(30, 30, 68, 68);
    },
    false,
  ),
);

/** Radial blob for round contact shadows. */
export const getRadialShadowTexture = memo(() =>
  canvasTexture(
    128,
    128,
    (ctx) => {
      const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, "rgba(0,0,0,0.9)");
      gradient.addColorStop(0.6, "rgba(0,0,0,0.35)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);
    },
    false,
  ),
);

/** Generic spine with gilt bands, tinted per instance for filler books. */
export const getFillerSpineTexture = memo(() =>
  canvasTexture(32, 256, (ctx) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 32, 256);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(0, 18, 32, 4);
    ctx.fillRect(0, 26, 32, 2);
    ctx.fillRect(0, 226, 32, 2);
    ctx.fillRect(0, 232, 32, 4);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(8, 60, 16, 110);
    const gradient = ctx.createLinearGradient(0, 0, 32, 0);
    gradient.addColorStop(0, "rgba(0,0,0,0.25)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.12)");
    gradient.addColorStop(1, "rgba(0,0,0,0.25)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 256);
  }),
);

/** Small engraved label plate for library sections. */
export const createLabelTexture = (text: string, sub: string) =>
  canvasTexture(512, 96, (ctx) => {
    ctx.fillStyle = "#EDE6DA";
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = "#2a2622";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 34px Inter, 'Inter Variable', Arial, sans-serif";
    ctx.letterSpacing = "8px";
    ctx.fillText(text.toUpperCase(), 256, 40);
    ctx.font = "400 18px Inter, 'Inter Variable', Arial, sans-serif";
    ctx.letterSpacing = "3px";
    ctx.fillStyle = "#8a7d6c";
    ctx.fillText(sub, 256, 74);
  });

/** Daylight seen through the windows. */
export const getSkyTexture = memo(() =>
  canvasTexture(256, 512, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#d9e7f2");
    gradient.addColorStop(0.55, "#f4f6f4");
    gradient.addColorStop(0.62, "#c8d3c0");
    gradient.addColorStop(1, "#aab79f");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = "rgba(120,145,110,0.55)";
    for (let i = 0; i < 40; i += 1) {
      ctx.beginPath();
      ctx.arc(Math.random() * 256, 300 + Math.random() * 40, 12 + Math.random() * 26, 0, Math.PI * 2);
      ctx.fill();
    }
  }),
);

/** Dusk garden seen through the reading-room window: a cool evening sky over dark foliage. */
export const getDuskTexture = memo(() =>
  canvasTexture(512, 512, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, "#2C3A55");
    sky.addColorStop(0.45, "#55688A");
    sky.addColorStop(0.7, "#8E8FA0");
    sky.addColorStop(1, "#C79F86");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    // Layers of foliage, darker and denser towards the bottom.
    const layers: [string, number, number, number][] = [
      ["rgba(52,70,66,0.85)", 150, 230, 70],
      ["rgba(36,52,46,0.92)", 230, 330, 60],
      ["rgba(24,36,31,0.96)", 320, 520, 70],
    ];
    layers.forEach(([color, top, bottom, count]) => {
      ctx.fillStyle = color;
      for (let i = 0; i < count; i += 1) {
        const x = rand() * 512;
        const y = top + rand() * (bottom - top);
        ctx.beginPath();
        ctx.arc(x, y, 18 + rand() * 46, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillRect(0, bottom - 10, 512, 512);
    });
    // A few warm windows of a neighbouring house glowing through the trees.
    ctx.fillStyle = "rgba(255,196,120,0.55)";
    [[380, 300], [404, 300], [380, 326]].forEach(([x, y]) => ctx.fillRect(x, y, 16, 20));
  }),
);
