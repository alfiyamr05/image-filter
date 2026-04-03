"use client";

interface Props {
  brightness: number;
  contrast: number;
  onBrightnessChange: (v: number) => void;
  onContrastChange: (v: number) => void;
}

export default function FilterControls({
  brightness,
  contrast,
  onBrightnessChange,
  onContrastChange,
}: Props) {
  return (
    <div className="flex flex-col gap-4 p-4 rounded-xl bg-[#1a1a1a]" data-testid="filter-controls">
      <label className="flex flex-col gap-1">
        <span className="text-xs text-[#888] uppercase tracking-wide">
          Brightness: {brightness}
        </span>
        <input
          type="range"
          min={-100}
          max={100}
          value={brightness}
          onChange={(e) => onBrightnessChange(Number(e.target.value))}
          data-testid="brightness-slider"
          className="accent-[#00c2c7]"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs text-[#888] uppercase tracking-wide">
          Contrast: {contrast}
        </span>
        <input
          type="range"
          min={-100}
          max={100}
          value={contrast}
          onChange={(e) => onContrastChange(Number(e.target.value))}
          data-testid="contrast-slider"
          className="accent-[#00c2c7]"
        />
      </label>
    </div>
  );
}
