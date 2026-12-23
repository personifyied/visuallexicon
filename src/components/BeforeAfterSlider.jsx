import React, { useRef, useState, useCallback, useEffect } from 'react';
import { MoveHorizontal, RotateCcw } from 'lucide-react';

export const MOTION_DEMO_IDS = new Set([
  'screen-shake',
  'hitstop',
  'particle-burst-telegraphing',
  'hit-flash',
  'knockback-recoil',
  'smear-frames',
  'follow-through',
  'squash-and-stretch',
  'spring-physics',
  'anticipation-frame',
  'stagger-animation',
  'kinetic-typography',
  'micro-interaction',
  'haptic-affordance',
  'sticky-header',
  'bottom-sheet',
  'snackbar-toast',
  'swipe-actions',
  'segmented-control',
  'chromatic-aberration',
  'parallax-scrolling',
  'parallax-background-layers',
  'skeleton-screen',
  'shimmer-effect',
]);

export default function BeforeAfterSlider({
  beforeContent,
  afterContent,
  beforeLabel = 'Before',
  afterLabel = 'After',
  heightClass = 'h-64 sm:h-72',
  initialSplit = 35,
  isMotion = false,
  demoKey = '',
}) {
  const containerRef = useRef(null);
  const [split, setSplit] = useState(initialSplit);
  const [dragging, setDragging] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);

  // Subtle one-shot intro sweep on load/term change so users notice it's draggable
  useEffect(() => {
    if (isMotion) return;
    setSplit(initialSplit);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const t1 = setTimeout(() => setSplit(58), 260);
    const t2 = setTimeout(() => setSplit(initialSplit), 820);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [demoKey, initialSplit, isMotion]);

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

  const handlePointerUp = () => setDragging(false);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') setSplit((s) => Math.max(4, s - 4));
    if (e.key === 'ArrowRight') setSplit((s) => Math.min(96, s + 4));
  };

  // Side-by-side animated mode for motion/game-feel terms (wipe slider hides motion!)
  if (isMotion) {
    return (
      <div className="space-y-2">
        <div key={replaySeed} className={`grid grid-cols-1 gap-2 sm:grid-cols-2 ${heightClass}`}>
          <div className="relative overflow-hidden rounded-lg border border-[#141311]/15 bg-[#0E1118]">
            {beforeContent}
            <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 rounded border border-white/15 bg-[#141311]/85 px-2 py-0.5 text-[10px] font-semibold text-[#F5F2EB]">
              {beforeLabel}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-[#D94826]/40 bg-[#0E1118]">
            {afterContent}
            <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 rounded bg-[#D94826] px-2 py-0.5 text-[10px] font-semibold text-white">
              {afterLabel}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#5C5850]">
          <span>Side-by-side live playback for motion terms</span>
          <button
            type="button"
            onClick={() => setReplaySeed((s) => s + 1)}
            className="inline-flex items-center gap-1 rounded border border-[#141311]/15 bg-[#FAF8F4] px-2 py-0.5 text-[11px] font-medium text-[#141311] transition-colors hover:bg-[#ECE7DC]"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        </div>
      </div>
    );
  }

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
      className={`relative w-full ${heightClass} select-none overflow-hidden rounded-lg border border-[#141311]/15 bg-[#0B0D11] cursor-ew-resize touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D94826]`}
    >
      {/* After (full layer) */}
      <div className="absolute inset-0">{afterContent}</div>

      {/* Before (clipped left layer) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          clipPath: `inset(0 ${100 - split}% 0 0)`,
          transition: dragging ? 'none' : 'clip-path 420ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {beforeContent}
      </div>

      {/* Divider line */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] -translate-x-1/2 bg-[#FAF8F4] shadow-[0_0_12px_rgba(20,19,17,0.6)]"
        style={{
          left: `${split}%`,
          transition: dragging ? 'none' : 'left 420ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#141311] bg-[#FAF8F4] text-[#141311] shadow-xl">
          <MoveHorizontal className="h-4 w-4 text-[#D94826]" />
        </div>
      </div>

      {/* Corner Badges */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 rounded border border-white/15 bg-[#141311]/85 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#F5F2EB] backdrop-blur-sm">
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute top-3 right-3 z-10 rounded bg-[#D94826] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white">
        {afterLabel}
      </div>
    </div>
  );
}
