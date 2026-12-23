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
        className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] -translate-x-1/2 bg-white/80 shadow-[0_0_16px_rgba(56,189,248,0.65)]"
        style={{ left: `${split}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#131720]/95 text-white shadow-xl backdrop-blur-md transition-transform duration-150">
          <MoveHorizontal className="h-4 w-4 text-sky-300" />
        </div>
      </div>

      {/* Corner Badges */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300 backdrop-blur-md">
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute top-3 right-3 z-10 rounded-full border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-sky-200 backdrop-blur-md">
        {afterLabel}
      </div>
    </div>
  );
}
