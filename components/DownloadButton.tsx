"use client";

interface Props {
  onDownload: () => void;
  disabled: boolean;
}

export default function DownloadButton({ onDownload, disabled }: Props) {
  return (
    <button
      onClick={onDownload}
      disabled={disabled}
      data-testid="download-btn"
      className="px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors
        bg-[#00c2c7] text-[#0f0f0f] hover:bg-[#00a8ad]
        disabled:bg-[#262626] disabled:text-[#555] disabled:cursor-not-allowed"
    >
      Download
    </button>
  );
}
