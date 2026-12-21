"use client";

import { useRadioControls, VintageRadio } from "@/components/vintage-radio";

export { MeshLabLazy } from "@/components/sandbox/experiments/mesh-lab-lazy";

/** Spec 0002 AC-13: the radio lives on /lab only. Its store is shared, so this button drives the floating player. */
export function RadioPanel() {
  const { isPlaying, currentTrack, handleTogglePlay } = useRadioControls();
  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={handleTogglePlay}
        className="rounded-full bg-ink px-5 py-3 font-medium text-bg hover:bg-accent"
      >
        {isPlaying ? "Pause" : "Play"}
      </button>
      <span className="font-mono text-[13px] text-muted">{currentTrack.title}</span>
      <VintageRadio />
    </div>
  );
}
