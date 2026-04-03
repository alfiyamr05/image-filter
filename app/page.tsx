"use client";

import { useState } from "react";
import DropZone from "@/components/DropZone";
import FilterSelector from "@/components/FilterSelector";
import FilterControls from "@/components/FilterControls";
import CanvasPreview from "@/components/CanvasPreview";
import DownloadButton from "@/components/DownloadButton";
import { useImageFilter, FilterName } from "@/hooks/useImageFilter";

export default function Home() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterName>("none");
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);

  const { canvasRef, download } = useImageFilter(
    imageFile,
    activeFilter,
    { brightness, contrast }
  );

  return (
    <main className="min-h-screen flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-3xl flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-[#f5f5f5] tracking-tight">
          Image Filter App
        </h1>

        <DropZone onFile={setImageFile} />

        <CanvasPreview canvasRef={canvasRef} hasImage={imageFile !== null} />

        <FilterSelector active={activeFilter} onChange={setActiveFilter} />

        {activeFilter === "brightness-contrast" && (
          <FilterControls
            brightness={brightness}
            contrast={contrast}
            onBrightnessChange={setBrightness}
            onContrastChange={setContrast}
          />
        )}

        <div className="flex justify-end">
          <DownloadButton onDownload={download} disabled={imageFile === null} />
        </div>
      </div>
    </main>
  );
}
