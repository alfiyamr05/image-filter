"use client";

import { RefObject } from "react";

interface Props {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  hasImage: boolean;
}

export default function CanvasPreview({ canvasRef, hasImage }: Props) {
  return (
    <div className="flex items-center justify-center w-full min-h-64 rounded-xl bg-[#1a1a1a] overflow-hidden">
      {!hasImage && (
        <p className="text-[#888] text-sm" data-testid="canvas-placeholder">
          Upload an image to get started
        </p>
      )}
      <canvas
        ref={canvasRef}
        data-testid="canvas"
        className="max-w-full h-auto"
        style={{ display: hasImage ? "block" : "none" }}
      />
    </div>
  );
}
