"use client";

import { useRef, useCallback, useEffect, useState } from "react";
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
  FilterOptions,
} from "@/lib/filters";

export type FilterName =
  | "none"
  | "grayscale"
  | "sepia"
  | "invert"
  | "brightness-contrast"
  | "fade"
  | "cross-process"
  | "barrel"
  | "ripple"
  | "swirl";

export function useImageFilter(
  imageFile: File | null,
  activeFilter: FilterName,
  options: FilterOptions = {}
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalRef = useRef<ImageData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load image into canvas and store original ImageData
  useEffect(() => {
    if (!imageFile) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsLoading(true);
    const img = new Image();
    const url = URL.createObjectURL(imageFile);
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      originalRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      setIsLoading(false);
    };
    img.src = url;
  }, [imageFile]);

  // Re-apply filter whenever filter or options change
  useEffect(() => {
    const canvas = canvasRef.current;
    const original = originalRef.current;
    if (!canvas || !original) return;

    const ctx = canvas.getContext("2d")!;
    const imageData = new ImageData(
      new Uint8ClampedArray(original.data),
      original.width,
      original.height
    );
    const { data, width, height } = imageData;

    switch (activeFilter) {
      case "grayscale":
        applyGrayscale(data);
        break;
      case "sepia":
        applySepia(data);
        break;
      case "invert":
        applyInvert(data);
        break;
      case "brightness-contrast":
        applyBrightnessContrast(data, options);
        break;
      case "fade":
        applyFade(data);
        break;
      case "cross-process":
        applyCrossProcess(data);
        break;
      case "barrel":
        applyBarrel(data, width, height);
        break;
      case "ripple":
        applyRipple(data, width, height);
        break;
      case "swirl":
        applySwirl(data, width, height);
        break;
      case "none":
      default:
        break;
    }

    ctx.putImageData(imageData, 0, 0);
  }, [activeFilter, options.brightness, options.contrast, imageFile]);

  const download = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "filtered-image.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, []);

  return { canvasRef, isLoading, download };
}
