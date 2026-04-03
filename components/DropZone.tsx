"use client";

import { useRef, useState, DragEvent, ChangeEvent } from "react";
import clsx from "clsx";

interface Props {
  onFile: (file: File) => void;
}

export default function DropZone({ onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) onFile(file);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  }

  return (
    <div
      data-testid="drop-zone"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={clsx(
        "flex flex-col items-center justify-center w-full h-40 rounded-xl border-2 border-dashed cursor-pointer transition-colors select-none",
        dragging
          ? "border-[#00c2c7] text-[#00c2c7] bg-[#00c2c710]"
          : "border-[#444] text-[#888] hover:border-[#00c2c7] hover:text-[#00c2c7]"
      )}
    >
      <span className="text-sm font-medium">
        {dragging ? "Drop to upload" : "Drag and drop an image or click to browse"}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
        data-testid="file-input"
      />
    </div>
  );
}
