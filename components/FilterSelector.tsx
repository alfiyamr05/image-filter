"use client";

import clsx from "clsx";
import { FilterName } from "@/hooks/useImageFilter";

const FILTERS: { id: FilterName; label: string }[] = [
  { id: "none", label: "None" },
  { id: "grayscale", label: "Grayscale" },
  { id: "sepia", label: "Sepia" },
  { id: "invert", label: "Invert" },
  { id: "brightness-contrast", label: "Brightness / Contrast" },
  { id: "fade", label: "Fade" },
  { id: "cross-process", label: "Cross-Process" },
  { id: "barrel", label: "Barrel" },
  { id: "ripple", label: "Ripple" },
  { id: "swirl", label: "Swirl" },
];

interface Props {
  active: FilterName;
  onChange: (filter: FilterName) => void;
}

export default function FilterSelector({ active, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
      {FILTERS.map(({ id, label }) => (
        <button
          key={id}
          data-testid={`filter-btn-${id}`}
          onClick={() => onChange(id)}
          className={clsx(
            "flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors border",
            active === id
              ? "border-[#00c2c7] text-[#00c2c7] bg-[#00c2c715]"
              : "border-transparent text-[#888] bg-[#262626] hover:text-[#f5f5f5] hover:border-[#444]"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
