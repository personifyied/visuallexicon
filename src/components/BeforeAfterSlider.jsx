import React, { useRef, useState, useCallback } from 'react';
import { MoveHorizontal } from 'lucide-react';

export default function BeforeAfterSlider({
  beforeContent,
  afterContent,
  beforeLabel = 'Before (Baseline)',
  afterLabel = 'After (Applied)',
  heightClass = 'h-64 sm:h-72',
  initialSplit = 52,
}) {
  const containerRef = useRef(null);
  const [split, setSplit] = useState(initialSplit);
  const [dragging, setDragging] = useState(false);

  const updateSplitFromClientX = useCallback((clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(4, Math.min(96, raw));
    setSplit(clamped);
  }, []);

  const handlePointerDown = (e) => {
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') setSplit((s) => Math.max(4, s - 4));
    if (e.key === 'ArrowRight') setSplit((s) => Math.min(96, s + 4));
  };

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="Before and after visual comparison slider"
      aria-valuemin={4}
      aria-valuemax={96}
      aria-valuenow={Math.round(split)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDragStart={(e) => e.preventDefault()}
      onKeyDown={handleKeyDown}
      className={`relative w-full ${heightClass} select-none overflow-hidden rounded-xl border border-white/10 bg-[#0B0D11] cursor-ew-resize touch-none focus:outline-none focus:ring-2 focus:ring-sky-400/50`}
    >
      {/* After (full right layer) */}
      <div className="absolute inset-0">{afterContent}</div>

      {/* Before (clipped left layer) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      >
        {beforeContent}
      </div>

      {/* Divider line */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] -translate-x-1/2 bg-[#FAF8F4] shadow-[0_0_14px_rgba(20,19,17,0.65)]"
        style={{ left: `${split}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#141311] bg-[#FAF8F4] text-[#141311] shadow-xl">
          <MoveHorizontal className="h-4 w-4 text-[#D94826]" />
        </div>
      </div>

      {/* Corner Badges */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 rounded border border-white/15 bg-[#141311]/85 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#F5F2EB] backdrop-blur-sm">
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute top-3 right-3 z-10 rounded border border-[#D94826]/60 bg-[#D94826] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white">
        {afterLabel}
      </div>
    </div>
  );
}
