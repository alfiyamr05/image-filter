export interface FilterOptions {
  brightness?: number; // -100 to 100
  contrast?: number;   // -100 to 100
}

function clamp(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

export function applyGrayscale(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const v = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    data[i] = data[i + 1] = data[i + 2] = clamp(v);
  }
}

export function applySepia(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    data[i]     = clamp(r * 0.393 + g * 0.769 + b * 0.189);
    data[i + 1] = clamp(r * 0.349 + g * 0.686 + b * 0.168);
    data[i + 2] = clamp(r * 0.272 + g * 0.534 + b * 0.131);
  }
}

export function applyInvert(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    data[i]     = 255 - data[i];
    data[i + 1] = 255 - data[i + 1];
    data[i + 2] = 255 - data[i + 2];
  }
}

export function applyBrightnessContrast(
  data: Uint8ClampedArray,
  options: FilterOptions = {}
): void {
  const brightness = options.brightness ?? 0;
  const contrast = options.contrast ?? 0;
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
  for (let i = 0; i < data.length; i += 4) {
    data[i]     = clamp(factor * (data[i]     - 128) + 128 + brightness);
    data[i + 1] = clamp(factor * (data[i + 1] - 128) + 128 + brightness);
    data[i + 2] = clamp(factor * (data[i + 2] - 128) + 128 + brightness);
  }
}

export function applyFade(data: Uint8ClampedArray): void {
  const factor = 0.6;
  const lift = 40;
  for (let i = 0; i < data.length; i += 4) {
    data[i]     = clamp(factor * (data[i]     - 128) + 128 + lift);
    data[i + 1] = clamp(factor * (data[i + 1] - 128) + 128 + lift);
    data[i + 2] = clamp(factor * (data[i + 2] - 128) + 128 + lift);
  }
}

function buildCrossProcessLUT(): [Uint8ClampedArray, Uint8ClampedArray, Uint8ClampedArray] {
  const r = new Uint8ClampedArray(256);
  const g = new Uint8ClampedArray(256);
  const b = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    // R: boosted S-curve
    r[i] = clamp(255 * (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t) * 1.1);
    // G: increased midtone contrast
    g[i] = clamp(255 * (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t));
    // B: shifted cyan in shadows, yellow in highlights
    b[i] = clamp(i < 128 ? i * 1.3 : i * 0.7 + 40);
  }
  return [r, g, b];
}

const crossProcessLUT = buildCrossProcessLUT();

export function applyCrossProcess(data: Uint8ClampedArray): void {
  const [rLut, gLut, bLut] = crossProcessLUT;
  for (let i = 0; i < data.length; i += 4) {
    data[i]     = rLut[data[i]];
    data[i + 1] = gLut[data[i + 1]];
    data[i + 2] = bLut[data[i + 2]];
  }
}

export function applyBarrel(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  k = 0.3
): void {
  const src = new Uint8ClampedArray(data);
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.sqrt(cx * cx + cy * cy);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x - cx) / maxR;
      const ny = (y - cy) / maxR;
      const r2 = nx * nx + ny * ny;
      const scale = 1 + k * r2;
      const sx = nx / scale * maxR + cx;
      const sy = ny / scale * maxR + cy;

      const px = Math.round(sx);
      const py = Math.round(sy);
      const di = (y * width + x) * 4;

      if (px >= 0 && px < width && py >= 0 && py < height) {
        const si = (py * width + px) * 4;
        data[di]     = src[si];
        data[di + 1] = src[si + 1];
        data[di + 2] = src[si + 2];
      } else {
        data[di] = data[di + 1] = data[di + 2] = 0;
      }
    }
  }
}

export function applyRipple(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  amplitude = 10,
  wavelength = 40
): void {
  const src = new Uint8ClampedArray(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const srcX = Math.round(x + amplitude * Math.sin((2 * Math.PI * y) / wavelength));
      const clampedX = Math.max(0, Math.min(width - 1, srcX));
      const di = (y * width + x) * 4;
      const si = (y * width + clampedX) * 4;
      data[di]     = src[si];
      data[di + 1] = src[si + 1];
      data[di + 2] = src[si + 2];
    }
  }
}

export function applySwirl(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  strength = 2.5
): void {
  const src = new Uint8ClampedArray(data);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.sqrt(cx * cx + cy * cy);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) + strength * Math.exp(-r / radius);
      const sx = Math.round(cx + r * Math.cos(angle));
      const sy = Math.round(cy + r * Math.sin(angle));
      const di = (y * width + x) * 4;

      if (sx >= 0 && sx < width && sy >= 0 && sy < height) {
        const si = (sy * width + sx) * 4;
        data[di]     = src[si];
        data[di + 1] = src[si + 1];
        data[di + 2] = src[si + 2];
      } else {
        data[di] = data[di + 1] = data[di + 2] = 0;
      }
    }
  }
}
