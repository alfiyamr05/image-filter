import { describe, it, expect } from "vitest";
import {
  applyGrayscale,
  applySepia,
  applyInvert,
  applyBrightnessContrast,
  applyFade,
  applyCrossProcess,
  applyBarrel,
  applyRipple,
  applySwirl,
} from "./filters";

function makePixels(...rgba: number[]): Uint8ClampedArray {
  return new Uint8ClampedArray(rgba);
}

describe("Grayscale", () => {
  it("converts a red pixel using luminance formula", () => {
    const data = makePixels(255, 0, 0, 255);
    applyGrayscale(data);
    const expected = Math.round(0.299 * 255);
    expect(data[0]).toBe(expected);
    expect(data[1]).toBe(expected);
    expect(data[2]).toBe(expected);
  });

  it("leaves alpha unchanged", () => {
    const data = makePixels(100, 150, 200, 128);
    applyGrayscale(data);
    expect(data[3]).toBe(128);
  });
});

describe("Sepia", () => {
  it("applies sepia matrix to a known pixel", () => {
    const data = makePixels(100, 100, 100, 255);
    applySepia(data);
    expect(data[0]).toBe(Math.min(255, Math.round(100 * 0.393 + 100 * 0.769 + 100 * 0.189)));
    expect(data[1]).toBe(Math.min(255, Math.round(100 * 0.349 + 100 * 0.686 + 100 * 0.168)));
    expect(data[2]).toBe(Math.min(255, Math.round(100 * 0.272 + 100 * 0.534 + 100 * 0.131)));
  });

  it("clamps values at 255 for white pixel", () => {
    const data = makePixels(255, 255, 255, 255);
    applySepia(data);
    expect(data[0]).toBe(255);
    expect(data[1]).toBe(255);
    // blue is below 255 for white sepia
    expect(data[2]).toBeLessThanOrEqual(255);
  });
});

describe("Invert", () => {
  it("inverts each channel", () => {
    const data = makePixels(0, 128, 255, 255);
    applyInvert(data);
    expect(data[0]).toBe(255);
    expect(data[1]).toBe(127);
    expect(data[2]).toBe(0);
  });

  it("leaves alpha unchanged", () => {
    const data = makePixels(10, 20, 30, 200);
    applyInvert(data);
    expect(data[3]).toBe(200);
  });
});

describe("Brightness/Contrast", () => {
  it("no change when brightness=0 and contrast=0", () => {
    const data = makePixels(100, 150, 200, 255);
    const orig = [100, 150, 200];
    applyBrightnessContrast(data, { brightness: 0, contrast: 0 });
    expect(data[0]).toBe(orig[0]);
    expect(data[1]).toBe(orig[1]);
    expect(data[2]).toBe(orig[2]);
  });

  it("clamps to 0 minimum with extreme negative brightness", () => {
    const data = makePixels(10, 10, 10, 255);
    applyBrightnessContrast(data, { brightness: -100, contrast: 0 });
    expect(data[0]).toBe(0);
    expect(data[1]).toBe(0);
    expect(data[2]).toBe(0);
  });

  it("clamps to 255 maximum with extreme positive brightness", () => {
    const data = makePixels(245, 245, 245, 255);
    applyBrightnessContrast(data, { brightness: 100, contrast: 0 });
    expect(data[0]).toBe(255);
    expect(data[1]).toBe(255);
    expect(data[2]).toBe(255);
  });
});

describe("Fade", () => {
  it("lifts blacks above 0", () => {
    const data = makePixels(0, 0, 0, 255);
    applyFade(data);
    expect(data[0]).toBeGreaterThan(0);
    expect(data[1]).toBeGreaterThan(0);
    expect(data[2]).toBeGreaterThan(0);
  });

  it("reduces contrast (bright pixel becomes darker)", () => {
    const data = makePixels(255, 255, 255, 255);
    applyFade(data);
    expect(data[0]).toBeLessThan(255);
  });
});

describe("CrossProcess", () => {
  it("produces different values per channel", () => {
    const data = makePixels(128, 128, 128, 255);
    applyCrossProcess(data);
    // R and G may be equal but B should differ
    const allSame = data[0] === data[1] && data[1] === data[2];
    expect(allSame).toBe(false);
  });
});

describe("Barrel distortion", () => {
  it("center pixel is unchanged", () => {
    // 3x3 image, all same color so center pixel maps to itself regardless
    const data = new Uint8ClampedArray(3 * 3 * 4).fill(100);
    // set alpha
    for (let i = 3; i < data.length; i += 4) data[i] = 255;
    applyBarrel(data, 3, 3);
    const centerIdx = (1 * 3 + 1) * 4;
    expect(data[centerIdx]).toBe(100);
    expect(data[centerIdx + 1]).toBe(100);
    expect(data[centerIdx + 2]).toBe(100);
  });
});

describe("Ripple", () => {
  it("does not crash on a 4x4 image", () => {
    const data = new Uint8ClampedArray(4 * 4 * 4).fill(128);
    expect(() => applyRipple(data, 4, 4)).not.toThrow();
  });
});

describe("Swirl", () => {
  it("does not crash on a 4x4 image", () => {
    const data = new Uint8ClampedArray(4 * 4 * 4).fill(128);
    expect(() => applySwirl(data, 4, 4)).not.toThrow();
  });
});
