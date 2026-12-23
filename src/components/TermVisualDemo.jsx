import React from 'react';
import { CATEGORY_MAP } from '../data/categories';

function BaseCanvas({ children, className = '', style }) {
  return (
    <div
      style={style}
      className={`pointer-events-none select-none relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0e1118] ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Renders unmistakable, high-contrast Before / After visual comparisons.
 * - Real generated images use draggable={false} + pointer-events-none so slider dragging never drags the image.
 * - All UI, App, Animation, Game Feel, and Lighting terms use vivid animated mini-scenes instead of generic text cards.
 */
export default function TermVisualDemo({ term, variant = 'after' }) {
  const isAfter = variant === 'after';
  const imgSrc = isAfter ? term.afterImg : term.beforeImg;

  if (imgSrc) {
    return (
      <div className="pointer-events-none select-none relative h-full w-full overflow-hidden bg-[#0B0D11]">
        <img
          src={imgSrc}
          alt={`${term.title} (${isAfter ? 'after' : 'before'})`}
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          className="pointer-events-none select-none h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  const primaryCat = CATEGORY_MAP[term.categories?.[0]] || { color: '#38BDF8', bg: 'rgba(56,189,248,0.12)' };
  const accent = primaryCat.color;

  switch (term.id) {
    /* -------------------- WEB DESIGN -------------------- */
    case 'sticky-header':
      return (
        <BaseCanvas className="p-4">
          <div className="relative h-48 w-72 overflow-hidden rounded-xl border border-white/15 bg-[#0B0D11] shadow-2xl">
            {/* Pinned header (AFTER only) */}
            {isAfter && (
              <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between border-b border-sky-400/35 bg-[#131720]/90 px-3 py-2 backdrop-blur-md">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-white">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  LEXICON
                </span>
                <div className="flex gap-2 text-[9px] font-semibold text-sky-200">
                  <span>Docs</span>
                  <span>Pricing</span>
                  <span>Login</span>
                </div>
              </div>
            )}
            {/* Scrolling page body */}
            <div className="w-full" style={{ animation: 'demoScrollUp 4.2s ease-in-out infinite' }}>
              {!isAfter && (
                <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800 px-3 py-2">
                  <span className="text-[10px] font-bold text-slate-300">LOGO</span>
                  <div className="flex gap-2 text-[9px] text-slate-400">
                    <span>Docs</span>
                    <span>Pricing</span>
                  </div>
                </div>
              )}
              <div className={`space-y-2.5 p-3 ${isAfter ? 'pt-11' : 'pt-3'}`}>
                <div className="h-12 rounded-lg bg-slate-800/80 p-2 text-[9px] text-slate-400">Hero Section</div>
                <div className="h-12 rounded-lg bg-slate-800/60 p-2 text-[9px] text-slate-400">Feature Block 1</div>
                <div className="h-12 rounded-lg bg-slate-800/60 p-2 text-[9px] text-slate-400">Feature Block 2</div>
                <div className="h-12 rounded-lg bg-slate-800/60 p-2 text-[9px] text-slate-400">Feature Block 3</div>
                <div className="h-12 rounded-lg bg-slate-800/60 p-2 text-[9px] text-slate-400">Footer</div>
              </div>
            </div>
            <div className="absolute bottom-1.5 right-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[8.5px] text-slate-300">
              {isAfter ? 'Menu stays pinned!' : 'Menu scrolls away'}
            </div>
          </div>
        </BaseCanvas>
      );

    case 'bento-grid':
      return (
        <BaseCanvas className="p-6">
          {!isAfter ? (
            <div className="grid h-44 w-full max-w-sm grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-center rounded border border-slate-700 bg-slate-800/60 p-3 text-xs text-slate-400">
                  Equal Box {i}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid h-44 w-full max-w-sm grid-cols-4 grid-rows-3 gap-2.5">
              <div className="col-span-2 row-span-2 flex flex-col justify-between rounded-2xl border border-sky-400/40 bg-gradient-to-br from-sky-500/25 to-[#131720] p-3">
                <span className="h-2 w-10 rounded-full bg-sky-400" />
                <div className="text-xs font-bold text-white">Hero Metric</div>
              </div>
              <div className="col-span-2 row-span-1 flex items-center gap-2 rounded-2xl border border-white/10 bg-[#181e2b] p-3">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-[11px] text-slate-200">Live Status</span>
              </div>
              <div className="col-span-1 row-span-2 flex flex-col justify-end rounded-2xl border border-violet-400/30 bg-violet-500/15 p-2">
                <div className="h-10 w-full rounded-lg bg-violet-400/30" />
              </div>
              <div className="col-span-1 row-span-1 rounded-2xl border border-white/10 bg-[#181e2b]" />
              <div className="col-span-2 row-span-1 flex items-center justify-between rounded-2xl border border-pink-400/30 bg-pink-500/15 p-3">
                <span className="h-1.5 w-16 rounded-full bg-pink-300" />
                <span className="font-mono text-[10px] font-bold text-pink-200">+24%</span>
              </div>
              <div className="col-span-1 row-span-1 rounded-2xl border border-amber-400/30 bg-amber-500/15" />
            </div>
          )}
        </BaseCanvas>
      );

    case 'split-screen-layout':
      return (
        <BaseCanvas className="p-5">
          {!isAfter ? (
            <div className="flex h-44 w-72 flex-col gap-2 rounded-xl border border-slate-700 bg-slate-800/60 p-3">
              <div className="h-16 rounded bg-slate-700" />
              <div className="h-3 w-2/3 rounded bg-slate-600" />
              <div className="h-2 w-full rounded bg-slate-700" />
              <div className="h-2 w-4/5 rounded bg-slate-700" />
            </div>
          ) : (
            <div className="grid h-44 w-72 grid-cols-2 overflow-hidden rounded-xl border border-sky-400/35 shadow-2xl">
              <div className="flex flex-col justify-center bg-[#131720] p-4 text-left">
                <div className="text-[9px] font-bold uppercase tracking-widest text-sky-400">50% Copy</div>
                <div className="mt-1 text-sm font-black leading-tight text-white">Bold Left Pane</div>
              </div>
              <div className="bg-gradient-to-br from-sky-500 via-indigo-500 to-fuchsia-600 p-4 flex items-end">
                <span className="rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-bold text-white">50% Visual</span>
              </div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'asymmetrical-layout':
      return (
        <BaseCanvas className="p-5">
          {!isAfter ? (
            <div className="grid h-40 w-72 grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-700 bg-slate-800 p-3 text-[10px] text-slate-400">50% Col</div>
              <div className="rounded-lg border border-slate-700 bg-slate-800 p-3 text-[10px] text-slate-400">50% Col</div>
            </div>
          ) : (
            <div className="grid h-40 w-72 grid-cols-5 gap-3 items-center">
              <div className="col-span-2 rounded-xl border border-white/10 bg-[#131720] p-3 text-left -translate-y-2">
                <div className="text-[10px] font-bold text-sky-300">40%</div>
                <div className="mt-1 text-xs font-bold text-white">Copy Anchor</div>
              </div>
              <div className="col-span-3 h-36 rounded-xl border border-sky-400/40 bg-gradient-to-br from-sky-500/35 to-violet-600/35 p-3 flex items-end justify-end translate-y-2 shadow-xl">
                <span className="text-[10px] font-bold text-white">60% Offset Hero</span>
              </div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'mega-menu':
      return (
        <BaseCanvas className="p-4">
          {!isAfter ? (
            <div className="w-72 rounded-lg border border-slate-700 bg-slate-800 p-2 text-[9px] text-slate-400 leading-loose">
              Home About Products Pricing Solutions Blog Docs API Status Careers Press Contact Legal Terms Privacy Cookies
            </div>
          ) : (
            <div className="w-72 rounded-xl border border-sky-400/35 bg-[#131720] p-3 shadow-2xl">
              <div className="grid grid-cols-3 gap-2.5 text-left">
                {[
                  ['Product', ['Graph', 'Matrix', 'Tray']],
                  ['Learn', ['Guides', 'Lexicon', 'API']],
                  ['Company', ['About', 'Blog', 'Careers']],
                ].map(([h, items]) => (
                  <div key={h}>
                    <div className="mb-1 text-[8.5px] font-bold uppercase tracking-wider text-sky-400">{h}</div>
                    {items.map((it) => (
                      <div key={it} className="text-[10px] text-slate-200 py-0.5">{it}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'z-pattern-f-pattern':
      return (
        <BaseCanvas className="p-5">
          <div className="relative h-44 w-72 rounded-xl border border-white/10 bg-[#131720] p-4">
            <div className="mb-3 h-3 w-1/3 rounded bg-slate-700" />
            <div className="mb-2 h-2 w-4/5 rounded bg-slate-700/80" />
            <div className="mb-3 h-2 w-3/5 rounded bg-slate-700/80" />
            <div className="mb-2 h-2 w-2/3 rounded bg-slate-700/60" />
            <div className="h-2 w-1/2 rounded bg-slate-700/60" />
            {isAfter && (
              <svg viewBox="0 0 260 150" className="absolute inset-0 h-full w-full">
                <path d="M22 26 L225 26 M22 60 L165 60 M22 26 L22 128" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                <circle cx="22" cy="26" r="5" fill="#38BDF8" />
                <circle cx="225" cy="26" r="5" fill="#38BDF8" />
                <circle cx="165" cy="60" r="5" fill="#38BDF8" />
                <circle cx="22" cy="128" r="5" fill="#38BDF8" />
              </svg>
            )}
          </div>
        </BaseCanvas>
      );

    /* -------------------- APP DESIGN -------------------- */
    case 'bottom-sheet':
      return (
        <BaseCanvas className="p-4">
          <div className="relative h-52 w-40 overflow-hidden rounded-2xl border-2 border-slate-600 bg-[#0B0D11]">
            <div className="space-y-2 p-2.5 opacity-40">
              <div className="h-6 rounded bg-slate-700" />
              <div className="h-10 rounded bg-slate-800" />
              <div className="h-10 rounded bg-slate-800" />
            </div>
            {!isAfter ? (
              <div className="absolute inset-x-3 top-14 rounded-md border border-slate-500 bg-slate-800 p-3 text-center text-[9px] text-slate-300 shadow-lg">
                Harsh centered popup blocks thumb
              </div>
            ) : (
              <div
                className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-emerald-400/40 bg-[#171d29] p-3 shadow-[0_-12px_30px_rgba(0,0,0,0.75)]"
                style={{ animation: 'sheetSlideLoop 3.6s cubic-bezier(0.16,1,0.3,1) infinite' }}
              >
                <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-slate-400/60" />
                <div className="text-[10px] font-bold text-white">Quick Actions</div>
                <div className="mt-1.5 h-6 rounded-lg bg-emerald-500/25 text-center leading-6 text-[9px] font-bold text-emerald-200">Confirm</div>
              </div>
            )}
          </div>
        </BaseCanvas>
      );

    case 'fab':
      return (
        <BaseCanvas className="p-4">
          <div className="relative h-52 w-40 overflow-hidden rounded-2xl border-2 border-slate-600 bg-[#0B0D11] p-2.5">
            {!isAfter && (
              <div className="mb-2 inline-block rounded bg-slate-700 px-2 py-0.5 text-[8.5px] text-slate-300">
                + New Item
              </div>
            )}
            <div className="space-y-1.5 opacity-60">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-7 rounded-lg bg-slate-800" />)}
            </div>
            {isAfter && (
              <div className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-400 text-xl font-black text-[#0B0D11] shadow-[0_6px_22px_rgba(52,211,153,0.65)]">
                +
              </div>
            )}
          </div>
        </BaseCanvas>
      );

    case 'safe-area-insets':
      return (
        <BaseCanvas className="p-4">
          <div className="relative h-52 w-40 overflow-hidden rounded-[22px] border-2 border-slate-500 bg-[#0B0D11]">
            {/* Phone notch */}
            <div className="absolute top-1.5 left-1/2 z-20 h-3.5 w-14 -translate-x-1/2 rounded-full bg-black border border-slate-700" />
            {/* Content */}
            <div className={isAfter ? 'px-3 pt-7 pb-6 text-left' : 'px-1 pt-0.5 text-left'}>
              <div className={`text-[10px] font-bold ${isAfter ? 'text-emerald-300' : 'text-rose-400'}`}>
                {isAfter ? 'Clear of notch!' : 'CUT OFF TITLE'}
              </div>
              <div className="mt-2 h-24 rounded-lg bg-slate-800/80" />
            </div>
            {/* Home indicator */}
            <div className="absolute bottom-1.5 left-1/2 h-1 w-14 -translate-x-1/2 rounded-full bg-slate-400/70" />
          </div>
        </BaseCanvas>
      );

    case 'thumb-zone':
      return (
        <BaseCanvas className="p-4">
          <div className="relative h-52 w-40 overflow-hidden rounded-2xl border-2 border-slate-600 bg-[#0B0D11]">
            {!isAfter ? (
              <div className="flex justify-start p-2">
                <div className="rounded bg-rose-500/80 px-2 py-1 text-[8px] font-bold text-white">Hard-to-reach CTA</div>
              </div>
            ) : (
              <>
                <div className="pointer-events-none absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-emerald-400/25 border-2 border-dashed border-emerald-400/60" />
                <div className="absolute inset-x-3 bottom-3 rounded-xl bg-emerald-400 py-2 text-center text-[9.5px] font-black text-[#0B0D11]">
                  Easy Thumb Zone
                </div>
              </>
            )}
          </div>
        </BaseCanvas>
      );

    case 'segmented-control':
      return (
        <BaseCanvas>
          {!isAfter ? (
            <div className="flex gap-1">
              <span className="border border-slate-500 bg-slate-700 px-3 py-1.5 text-xs text-white">Day</span>
              <span className="border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-400">Week</span>
              <span className="border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-400">Year</span>
            </div>
          ) : (
            <div className="relative flex w-56 rounded-full border border-white/15 bg-[#131720] p-1">
              <div
                className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.6)]"
                style={{ animation: 'pillSlideLoop 3s cubic-bezier(0.16,1,0.3,1) infinite' }}
              />
              <span className="relative z-10 flex-1 py-1.5 text-center text-xs font-bold text-slate-200 mix-blend-difference">List</span>
              <span className="relative z-10 flex-1 py-1.5 text-center text-xs font-bold text-slate-200 mix-blend-difference">Grid</span>
            </div>
          )}
        </BaseCanvas>
      );

    case 'snackbar-toast':
      return (
        <BaseCanvas className="p-4">
          <div className="relative flex h-44 w-64 items-center justify-center rounded-xl border border-white/10 bg-[#0B0D11]">
            {!isAfter ? (
              <div className="rounded-md border border-slate-500 bg-slate-800 px-4 py-3 text-center text-[10px] text-slate-200 shadow-2xl">
                <div>Saved! Click OK.</div>
                <div className="mt-2 inline-block rounded bg-slate-600 px-3 py-0.5 text-[9px]">OK</div>
              </div>
            ) : (
              <div
                className="absolute bottom-3 flex items-center gap-2 rounded-full border border-emerald-400/40 bg-[#172124] px-3.5 py-1.5 text-[10.5px] font-semibold text-emerald-200 shadow-2xl"
                style={{ animation: 'toastSlideLoop 3.2s cubic-bezier(0.16,1,0.3,1) infinite' }}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Saved to Tray
                <span className="ml-1 text-white/60 underline">Undo</span>
              </div>
            )}
          </div>
        </BaseCanvas>
      );

    case 'progressive-disclosure':
      return (
        <BaseCanvas className="p-5">
          {!isAfter ? (
            <div className="grid w-64 grid-cols-2 gap-1.5">
              {['Opt 1', 'Opt 2', 'Flag A', 'Flag B', 'Mode X', 'Mode Y', 'Debug', 'Cache'].map((o) => (
                <div key={o} className="rounded bg-slate-800 px-2 py-1 text-[9.5px] text-slate-400 border border-slate-700">{o}: OFF</div>
              ))}
            </div>
          ) : (
            <div className="w-64 space-y-2 rounded-xl border border-white/10 bg-[#131720] p-3">
              <div className="flex justify-between text-xs text-white"><span>Auto-save</span><span className="text-emerald-400 font-bold">ON</span></div>
              <div className="flex justify-between text-xs text-white"><span>Dark Mode</span><span className="text-emerald-400 font-bold">ON</span></div>
              <div className="border-t border-white/10 pt-2 text-[10.5px] font-semibold text-slate-400">▸ Advanced Settings (6)</div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'empty-state':
      return (
        <BaseCanvas className="p-5">
          {!isAfter ? (
            <div className="flex h-40 w-64 items-center justify-center rounded-xl border border-slate-700 bg-[#0B0D11] text-[10px] text-slate-600">
              No records.
            </div>
          ) : (
            <div className="flex h-40 w-64 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#131720] text-center p-4">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 text-lg">✦</div>
              <div className="text-xs font-bold text-white">No saved prompts yet</div>
              <div className="mt-2 rounded-lg bg-emerald-400 px-3 py-1 text-[10px] font-black text-[#0B0D11]">+ Create First</div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'pill-badges':
      return (
        <BaseCanvas>
          {!isAfter ? (
            <div className="text-xs text-slate-400">design, motion, shader, retro</div>
          ) : (
            <div className="flex flex-wrap justify-center gap-2 max-w-[260px]">
              {[
                ['Design', '#38BDF8'],
                ['Motion', '#A78BFA'],
                ['Shader', '#FB923C'],
                ['Retro', '#F472B6'],
              ].map(([lbl, c]) => (
                <span key={lbl} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold" style={{ borderColor: `${c}66`, backgroundColor: `${c}20`, color: c }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c }} />
                  {lbl} ×
                </span>
              ))}
            </div>
          )}
        </BaseCanvas>
      );

    case 'bottom-tab-bar':
      return (
        <BaseCanvas className="p-4">
          <div className="relative h-52 w-44 overflow-hidden rounded-2xl border-2 border-slate-600 bg-[#0B0D11]">
            {!isAfter && (
              <div className="flex justify-end p-2.5 text-slate-400 text-sm">☰</div>
            )}
            <div className="p-3 space-y-2 opacity-35">
              <div className="h-14 rounded-lg bg-slate-800" />
              <div className="h-14 rounded-lg bg-slate-800" />
            </div>
            {isAfter && (
              <div className="absolute inset-x-0 bottom-0 flex justify-around border-t border-white/10 bg-[#131720]/95 py-2.5 backdrop-blur-md">
                {['Home', 'Search', 'Saved', 'Me'].map((t, i) => (
                  <div key={t} className={`flex flex-col items-center gap-0.5 text-[8.5px] font-bold ${i === 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    <span className={`h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-emerald-400 shadow-[0_0_8px_#34D399]' : 'bg-slate-600'}`} />
                    {t}
                  </div>
                ))}
              </div>
            )}
          </div>
        </BaseCanvas>
      );

    case 'swipe-actions':
      return (
        <BaseCanvas className="p-5">
          <div className="relative h-14 w-64 overflow-hidden rounded-xl border border-white/10 bg-rose-600">
            <div className="absolute inset-y-0 right-0 flex w-20 items-center justify-center text-xs font-bold text-white">
              Delete
            </div>
            <div
              className="relative z-10 flex h-full w-full items-center bg-[#131720] px-4 text-xs font-semibold text-white"
              style={isAfter ? { animation: 'swipeRowLoop 3.2s cubic-bezier(0.16,1,0.3,1) infinite' } : undefined}
            >
              {isAfter ? '← Swipe message row' : 'Static cluttered row [Del]'}
            </div>
          </div>
        </BaseCanvas>
      );

    case 'stepper-onboarding':
      return (
        <BaseCanvas className="p-5">
          {!isAfter ? (
            <div className="w-60 rounded-lg border border-slate-700 bg-slate-800 p-3 text-[9.5px] leading-relaxed text-slate-400">
              Welcome to our app! Step 1: configure your profile. Step 2: link accounts. Step 3: explore templates. Step 4: start creating.
            </div>
          ) : (
            <div className="flex w-60 flex-col items-center rounded-2xl border border-emerald-400/30 bg-[#131720] p-4 text-center">
              <div className="mb-2 h-10 w-10 rounded-xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center font-black">02</div>
              <div className="text-xs font-bold text-white">Pick Your Vibe</div>
              <div className="mt-3 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
                <span className="h-1.5 w-6 rounded-full bg-emerald-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
              </div>
            </div>
          )}
        </BaseCanvas>
      );

    /* -------------------- ANIMATIONS & MICRO -------------------- */
    case 'micro-interaction':
    case 'haptic-affordance':
      return (
        <BaseCanvas>
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-2xl text-2xl ${
              isAfter
                ? 'border border-pink-400/50 bg-pink-500/20 text-pink-400 shadow-[0_0_28px_rgba(244,114,182,0.5)]'
                : 'border border-slate-700 bg-slate-800 text-slate-500'
            }`}
            style={isAfter ? { animation: 'heartPopLoop 2s cubic-bezier(0.34,1.56,0.64,1) infinite' } : undefined}
          >
            ♥
          </div>
        </BaseCanvas>
      );

    case 'backdrop-blur-reveal':
      return (
        <BaseCanvas>
          <div className={`grid grid-cols-3 gap-2 opacity-80 ${isAfter ? 'blur-sm scale-95' : ''}`}>
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-12 w-16 rounded-lg bg-sky-500/35 border border-sky-400/30" />)}
          </div>
          <div className="absolute z-10 rounded-xl border border-white/25 bg-[#131720]/95 px-5 py-3 text-xs font-bold text-white shadow-2xl">
            {isAfter ? 'Blurred Focus Modal' : 'Busy Sharp Background'}
          </div>
        </BaseCanvas>
      );

    case 'claymorphism':
      return (
        <BaseCanvas className={isAfter ? 'bg-gradient-to-br from-[#2e2352] to-[#13172a]' : 'bg-slate-900'}>
          <div
            className="flex h-36 w-60 flex-col items-center justify-center rounded-[28px] p-5"
            style={
              isAfter
                ? {
                    background: 'linear-gradient(145deg, #a78bfa, #7c3aed)',
                    boxShadow: '0 20px 35px -10px rgba(0,0,0,0.6), inset -8px -8px 18px rgba(46,16,101,0.55), inset 8px 8px 18px rgba(255,255,255,0.45)',
                  }
                : { background: '#475569', borderRadius: '6px' }
            }
          >
            <div className={`text-sm font-black ${isAfter ? 'text-white' : 'text-slate-300'}`}>
              {isAfter ? 'Soft 3D Clay' : 'Flat Solid Box'}
            </div>
          </div>
        </BaseCanvas>
      );

    case 'command-palette':
      return (
        <BaseCanvas className="p-5">
          {!isAfter ? (
            <div className="flex max-w-xs flex-wrap justify-center gap-1.5 opacity-65">
              {['File', 'Edit', 'View', 'Settings', 'Billing', 'Export', 'Help', 'Keys', 'Logs', 'Team'].map((x) => (
                <span key={x} className="rounded bg-slate-800 px-2 py-1 text-[10px] text-slate-400">{x}</span>
              ))}
            </div>
          ) : (
            <div className="w-64 overflow-hidden rounded-2xl border border-white/20 bg-[#131720] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 text-xs text-slate-300">
                <span>Search commands...</span>
                <kbd className="rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-white">⌘K</kbd>
              </div>
              <div className="space-y-0.5 p-1.5 text-[11px]">
                <div className="rounded-lg bg-sky-500/20 px-2.5 py-1.5 font-semibold text-sky-200">→ Open Slop Converter</div>
                <div className="px-2.5 py-1.5 text-slate-400">Jump to Rim Lighting</div>
              </div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'mesh-gradient':
      return (
        <BaseCanvas
          style={
            isAfter
              ? {
                  background:
                    'radial-gradient(circle at 20% 25%, rgba(56,189,248,0.65), transparent 48%), radial-gradient(circle at 80% 30%, rgba(192,132,252,0.65), transparent 46%), radial-gradient(circle at 55% 85%, rgba(251,146,60,0.55), transparent 50%), #0B0D11',
                }
              : { background: '#1e293b' }
          }
        >
          <span className="rounded-xl border border-white/20 bg-black/40 px-4 py-2 text-xs font-bold text-white backdrop-blur">
            {isAfter ? 'Multi-Point Aurora Mesh' : 'Flat Single Background'}
          </span>
        </BaseCanvas>
      );

    case 'spotlight-cursor-glow':
      return (
        <BaseCanvas className="p-6">
          <div
            className="relative flex h-36 w-64 items-center justify-center rounded-2xl border p-5"
            style={
              isAfter
                ? {
                    borderColor: 'rgba(56,189,248,0.65)',
                    background: 'radial-gradient(150px circle at 68% 32%, rgba(56,189,248,0.34), #131720 75%)',
                    boxShadow: '0 0 28px -8px rgba(56,189,248,0.65)',
                  }
                : { borderColor: 'rgba(255,255,255,0.08)', background: '#131720' }
            }
          >
            <span className={`text-xs font-bold ${isAfter ? 'text-white' : 'text-slate-500'}`}>
              {isAfter ? 'Cursor-Tracked Edge Glow' : 'Static Unlit Dark Card'}
            </span>
          </div>
        </BaseCanvas>
      );

    case 'glassmorphism':
      return (
        <BaseCanvas>
          <div className="absolute -left-8 -top-8 h-44 w-44 rounded-full bg-sky-500/70 blur-2xl" />
          <div className="absolute -bottom-10 right-6 h-48 w-48 rounded-full bg-fuchsia-500/65 blur-2xl" />
          <div className="absolute top-10 right-24 h-24 w-24 rounded-full bg-amber-400/60 blur-xl" />
          <div className={isAfter ? 'relative z-10 w-64 rounded-2xl border border-white/30 bg-white/[0.1] p-5 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl' : 'relative z-10 w-64 rounded-md border border-slate-600 bg-slate-800 p-5'}>
            <div className="mb-1.5 text-xs font-bold text-white">{isAfter ? 'Frosted Translucent Glass' : 'Opaque Solid Panel'}</div>
            <p className="text-[11px] leading-relaxed text-slate-200/85">
              {isAfter ? 'backdrop-filter: blur(16px) + crisp 1px edge highlight.' : 'Blocks all underlying light and depth.'}
            </p>
          </div>
        </BaseCanvas>
      );

    case 'neubrutalism':
      return (
        <BaseCanvas className={isAfter ? 'bg-[#FEF08A]' : 'bg-slate-900'}>
          <div className={isAfter ? 'w-56 rounded-md border-[4px] border-black bg-[#A78BFA] p-5 text-black shadow-[7px_7px_0px_#000]' : 'w-56 rounded-md border border-slate-700 bg-slate-800 p-5 text-slate-300'}>
            <div className="text-sm font-black uppercase tracking-tight">{isAfter ? 'Thick Ink + Hard Drop!' : 'Plain Soft Card'}</div>
            <div className={isAfter ? 'mt-3 inline-block border-[2.5px] border-black bg-[#4ADE80] px-3 py-1 text-xs font-black shadow-[4px_4px_0px_#000]' : 'mt-3 inline-block rounded bg-slate-700 px-3 py-1 text-xs'}>Action</div>
          </div>
        </BaseCanvas>
      );

    case 'whitespace':
    case 'swiss-grid':
      return (
        <BaseCanvas className="p-6">
          {!isAfter ? (
            <div className="w-72 border border-slate-700 bg-slate-800 p-1 text-left">
              <div className="text-sm font-bold text-white">CrampedHeadingNoRoom</div>
              <div className="text-[10px] leading-tight text-slate-300">Everything jammed tight against borders with zero breathing room.</div>
              <div className="mt-1 flex gap-1">
                <span className="bg-slate-600 px-2 py-0.5 text-[10px]">BTN1</span>
                <span className="bg-slate-600 px-2 py-0.5 text-[10px]">BTN2</span>
              </div>
            </div>
          ) : (
            <div className="relative w-72 rounded-xl border border-white/10 bg-[#131720] p-7 text-left">
              {term.id === 'swiss-grid' && (
                <div className="pointer-events-none absolute inset-0 grid grid-cols-6 gap-2 px-4 opacity-25">
                  {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="bg-sky-400/35" />)}
                </div>
              )}
              <div className="relative text-[10px] font-bold uppercase tracking-[0.16em] text-sky-400">01 / Focus</div>
              <div className="relative mt-2 text-lg font-bold tracking-tight text-white">Effortless Breathing Room</div>
              <p className="relative mt-2 text-xs leading-relaxed text-slate-400">Open margins pull instant attention to the message.</p>
            </div>
          )}
        </BaseCanvas>
      );

    case 'dark-mode-elevation':
      return (
        <BaseCanvas className="p-6">
          {!isAfter ? (
            <div className="relative h-44 w-64 rounded-lg border border-black bg-[#07080a] p-4">
              <div className="text-[10px] text-slate-600">Base #07080A</div>
              <div className="mt-3 rounded bg-[#07080a] p-4 shadow-[0_10px_25px_#000]">
                <div className="text-[10px] text-slate-500">Muddy invisible card</div>
              </div>
            </div>
          ) : (
            <div className="relative h-44 w-64 rounded-xl border border-white/10 bg-[#0B0D11] p-4">
              <div className="font-mono text-[10px] text-slate-500">Base #0B0D11</div>
              <div className="mt-2.5 rounded-xl border border-white/10 bg-[#131720] p-3.5 shadow-lg">
                <div className="font-mono text-[10px] text-slate-300">Card #131720</div>
                <div className="mt-2 rounded-lg border border-white/20 bg-[#232D42] p-2.5 font-mono text-[10px] font-bold text-sky-300 shadow-xl">Popover #232D42</div>
              </div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'skeleton-screen':
    case 'shimmer-effect':
      return (
        <BaseCanvas className="p-6">
          <div className="relative w-64 overflow-hidden rounded-xl border border-white/10 bg-[#131720] p-4">
            {isAfter ? (
              <>
                <div className="mb-3 h-24 w-full rounded-lg bg-slate-800" />
                <div className="mb-2 h-3.5 w-3/4 rounded-full bg-slate-700" />
                <div className="h-3 w-1/2 rounded-full bg-slate-800" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(105deg, transparent 22%, rgba(255,255,255,0.22) 50%, transparent 78%)', animation: 'shimmerSweep 2s infinite ease-in-out' }} />
              </>
            ) : (
              <div className="flex h-36 flex-col items-center justify-center gap-3 text-slate-400">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-600 border-t-slate-300" />
                <span className="text-xs">Loading spinner...</span>
              </div>
            )}
          </div>
        </BaseCanvas>
      );

    /* -------------------- GAMES & FEEL -------------------- */
    case 'smear-frames':
      return (
        <BaseCanvas className="bg-[#0a0c12]">
          <div className="relative flex h-32 w-56 items-center justify-center">
            {isAfter && (
              <svg viewBox="0 0 180 120" className="absolute h-full w-full" style={{ animation: 'smearSwing 1.8s ease-out infinite' }}>
                <path d="M25 90 Q110 5 160 70 Q110 38 40 96 Z" fill="#FB923C" opacity="0.85" />
              </svg>
            )}
            <div className="h-2.5 w-24 rounded-full bg-slate-200 -rotate-12" />
          </div>
        </BaseCanvas>
      );

    case 'follow-through':
      return (
        <BaseCanvas>
          <div className="flex flex-col items-center">
            <div className="h-10 w-10 rounded-full bg-orange-400 shadow-lg" />
            <div
              className={`-mt-1 h-16 w-9 rounded-b-xl ${isAfter ? 'bg-gradient-to-b from-rose-500 to-rose-700' : 'bg-slate-600'}`}
              style={isAfter ? { animation: 'capeSway 1.6s ease-in-out infinite', transformOrigin: 'top center' } : undefined}
            />
          </div>
        </BaseCanvas>
      );

    case 'coyote-time':
      return (
        <BaseCanvas className="p-5">
          <div className="relative h-40 w-64">
            <div className="absolute bottom-8 left-0 h-5 w-32 rounded-r bg-slate-600" />
            {isAfter && (
              <div className="absolute bottom-8 left-32 h-5 w-16 border-t-2 border-dashed border-emerald-400 bg-emerald-400/20 text-[8px] font-bold text-emerald-300 flex items-center justify-center">
                +120ms
              </div>
            )}
            <div className={`absolute h-7 w-7 rounded-lg ${isAfter ? 'bottom-16 left-40 bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.7)]' : 'bottom-2 left-36 bg-rose-500'}`} />
            <div className="absolute bottom-1 left-2 font-mono text-[9px] text-slate-300">
              {isAfter ? 'Still jumps past ledge!' : 'Falls immediately off edge'}
            </div>
          </div>
        </BaseCanvas>
      );

    case 'diegetic-ui':
      return (
        <BaseCanvas className="bg-[#090c12]">
          {!isAfter ? (
            <div className="relative h-40 w-64 rounded-xl border border-slate-700 bg-[#131720]">
              <div className="absolute top-2 left-2 h-2.5 w-24 rounded bg-rose-500" />
              <div className="absolute bottom-2 right-2 text-[9px] text-slate-400">HP: 80% / AMMO: 14</div>
              <div className="absolute top-1/2 left-1/2 h-16 w-12 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-slate-600" />
            </div>
          ) : (
            <div className="relative flex h-40 w-64 items-center justify-center rounded-xl border border-cyan-400/25 bg-[#0e141f]">
              <div className="relative flex h-24 w-16 flex-col items-center justify-center gap-1 rounded-2xl border border-slate-500 bg-slate-800 shadow-2xl">
                {[1, 2, 3, 4].map((seg) => (
                  <div key={seg} className="h-2.5 w-3.5 rounded-sm bg-cyan-400 shadow-[0_0_10px_#22D3EE]" />
                ))}
              </div>
              <div className="absolute bottom-2 font-mono text-[9px] text-cyan-300">Health built on suit spine</div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'parallax-scrolling':
    case 'parallax-background-layers':
    case 'atmospheric-perspective':
      return (
        <BaseCanvas>
          <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#0b1b3a] via-[#1d3557] to-[#0b0d11]">
            <div className="absolute top-6 right-16 h-12 w-12 rounded-full bg-sky-200/85" />
            <svg viewBox="0 0 400 120" className="absolute bottom-14 -left-[10%] h-28 w-[120%]" style={isAfter ? { animation: 'parallaxDriftMid 6s ease-in-out infinite' } : undefined}>
              <path d="M0 120 L60 40 L130 85 L210 25 L300 78 L360 36 L420 120 Z" fill={isAfter ? '#60a5fa55' : '#0b0d11'} />
            </svg>
            <svg viewBox="0 0 400 120" className="absolute bottom-6 -left-[15%] h-24 w-[130%]" style={isAfter ? { animation: 'parallaxDrift 4.2s ease-in-out infinite reverse' } : undefined}>
              <path d="M0 120 L50 65 L120 92 L190 48 L260 88 L330 52 L420 120 Z" fill={isAfter ? '#1e293b' : '#0b0d11'} />
            </svg>
            <div className="absolute bottom-0 left-0 right-0 h-10 bg-[#05070a]" />
          </div>
        </BaseCanvas>
      );

    case 'squash-and-stretch':
    case 'spring-physics':
    case 'anticipation-frame':
      return (
        <BaseCanvas className="flex-col justify-end pb-10">
          <div className="relative flex h-40 w-full items-end justify-center">
            <div
              className={`h-14 w-14 rounded-2xl border ${isAfter ? 'border-violet-200 bg-gradient-to-br from-violet-400 to-fuchsia-500 shadow-[0_0_28px_rgba(167,139,250,0.65)]' : 'border-slate-500 bg-slate-600'}`}
              style={isAfter ? { animation: 'floatBounce 1.7s cubic-bezier(0.28, 0.84, 0.42, 1) infinite', transformOrigin: 'bottom center' } : { animation: 'bounce 1.7s linear infinite' }}
            />
            <div className="absolute bottom-0 h-[2px] w-44 bg-white/20" />
          </div>
        </BaseCanvas>
      );

    case 'screen-shake':
    case 'hitstop':
    case 'particle-burst-telegraphing':
    case 'hit-flash':
    case 'knockback-recoil':
      return (
        <BaseCanvas>
          <div className="relative flex h-36 w-60 items-center justify-center rounded-xl border border-white/10 bg-[#131720]" style={isAfter ? { animation: 'shakeMicro 2s infinite' } : undefined}>
            <div className={`flex h-16 w-16 items-center justify-center rounded-xl text-xs font-black ${isAfter && term.id === 'hit-flash' ? 'bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.95)]' : isAfter ? 'border-2 border-orange-200 bg-orange-500 text-black shadow-[0_0_32px_rgba(251,146,60,0.85)]' : 'border border-slate-600 bg-slate-700 text-slate-400'}`}>
              HIT!
            </div>
            {isAfter &&
              [['-56px', '-42px'], ['58px', '-32px'], ['-48px', '36px'], ['54px', '40px'], ['0px', '-56px'], ['64px', '6px']].map(([dx, dy], i) => (
                <span key={i} className="pointer-events-none absolute h-2.5 w-2.5 rounded-full bg-amber-300" style={{ '--dx': dx, '--dy': dy, animation: 'particleOut 2s ease-out infinite' }} />
              ))}
          </div>
        </BaseCanvas>
      );

    case 'rim-lighting':
    case 'fresnel-rim-shader':
      return (
        <BaseCanvas className="bg-[#05060a]">
          {isAfter && <div className="absolute h-48 w-48 rounded-full bg-cyan-400/25 blur-3xl" />}
          <div
            className="relative h-36 w-36 rounded-full"
            style={
              isAfter
                ? {
                    background: 'radial-gradient(circle at 42% 45%, #0c121e 52%, #070b14 70%, #22d3ee 100%)',
                    boxShadow: 'inset -8px -4px 18px rgba(34,211,238,0.95), inset 5px 5px 14px rgba(251,191,36,0.75), 0 0 38px rgba(34,211,238,0.45)',
                  }
                : { background: '#11151d' }
            }
          />
        </BaseCanvas>
      );

    case 'global-illumination':
      return (
        <BaseCanvas className="bg-[#11141c]">
          <div className="relative flex h-44 w-64 items-end justify-center gap-4 border-b-2 border-slate-600 p-4">
            <div className="absolute left-0 top-0 bottom-0 w-3 bg-rose-500" />
            <div className="absolute right-0 top-0 bottom-0 w-3 bg-cyan-400" />
            <div
              className="h-24 w-24 rounded-xl bg-slate-200"
              style={isAfter ? { boxShadow: '-16px 0 32px -4px rgba(244,63,94,0.65), 16px 0 32px -4px rgba(34,211,238,0.65)' } : undefined}
            />
          </div>
        </BaseCanvas>
      );

    case 'anamorphic-lens-flare':
      return (
        <BaseCanvas className="bg-[#05070d]">
          <div className="relative flex items-center justify-center">
            {isAfter && (
              <div className="absolute h-2 w-80 bg-gradient-to-r from-transparent via-cyan-300 to-transparent opacity-95 blur-[1.5px] shadow-[0_0_24px_#38BDF8]" />
            )}
            <div className="h-8 w-8 rounded-full bg-white shadow-[0_0_24px_#fff]" />
          </div>
        </BaseCanvas>
      );

    case 'volumetric-lighting':
    case 'chiaroscuro':
      return (
        <BaseCanvas className={isAfter ? 'bg-gradient-to-br from-[#2a1b14] via-[#131724] to-[#080a0f]' : 'bg-[#1a1f29]'}>
          {isAfter && (
            <>
              <div className="pointer-events-none absolute -top-16 left-8 h-80 w-28 bg-gradient-to-b from-amber-300/65 via-amber-200/20 to-transparent blur-xl" style={{ animation: 'godRaySway 4.8s ease-in-out infinite' }} />
              <div className="pointer-events-none absolute -top-16 left-36 h-80 w-20 bg-gradient-to-b from-amber-200/50 via-sky-200/15 to-transparent blur-xl" style={{ animation: 'godRaySway 6s ease-in-out infinite reverse' }} />
            </>
          )}
          <div className={`relative z-10 h-24 w-24 rounded-2xl border ${isAfter ? 'border-amber-200/40 bg-[#171210] shadow-[0_24px_50px_rgba(0,0,0,0.85)]' : 'border-slate-600 bg-slate-600'}`} />
        </BaseCanvas>
      );

    case 'depth-of-field':
      return (
        <BaseCanvas className="bg-[#0b0f18]">
          <div className={`absolute top-6 left-10 h-16 w-16 rounded-full bg-amber-400/75 ${isAfter ? 'blur-md' : ''}`} />
          <div className={`absolute bottom-8 right-12 h-24 w-24 rounded-full bg-sky-400/65 ${isAfter ? 'blur-lg' : ''}`} />
          <div className={`absolute top-12 right-24 h-12 w-12 rounded-full bg-pink-400/65 ${isAfter ? 'blur-md' : ''}`} />
          <div className="relative z-10 rounded-2xl border border-white/30 bg-[#131720]/95 px-6 py-4 text-sm font-bold text-white shadow-2xl">
            Sharp Subject
          </div>
        </BaseCanvas>
      );

    case 'ambient-occlusion':
      return (
        <BaseCanvas className="bg-[#2a3140]">
          <div className="relative flex h-44 w-64 items-end justify-center border-b-2 border-slate-500">
            <div className="relative z-10 h-24 w-24 rounded-lg bg-slate-200" style={isAfter ? { boxShadow: '0 22px 24px -6px rgba(0,0,0,0.95), 0 6px 8px rgba(0,0,0,0.92)' } : undefined} />
            {isAfter && <div className="absolute -bottom-1 h-4 w-32 rounded-full bg-black/90 blur-md" />}
          </div>
        </BaseCanvas>
      );

    case 'chromatic-aberration':
      return (
        <BaseCanvas>
          <div className={`text-4xl font-black tracking-tighter ${isAfter ? 'text-white' : 'text-slate-400'}`} style={isAfter ? { animation: 'chromaticFlash 2s infinite', textShadow: '-3px 0 #f43f5e, 3px 0 #38bdf8' } : undefined}>
            IMPACT
          </div>
        </BaseCanvas>
      );

    case 'scanlines-crt-bloom':
      return (
        <BaseCanvas className="bg-[#090d14]">
          <div className="relative flex h-36 w-64 items-center justify-center overflow-hidden rounded-2xl border border-emerald-400/35 bg-[#04110b]">
            <span className={`font-mono text-2xl font-bold tracking-widest ${isAfter ? 'text-emerald-300 drop-shadow-[0_0_16px_rgba(52,211,153,0.95)]' : 'text-emerald-800'}`}>PLAY NOW</span>
            {isAfter && (
              <>
                <div className="pointer-events-none absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 1px, transparent 1px, transparent 3px)' }} />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,transparent_50%,rgba(0,0,0,0.8)_100%)]" />
              </>
            )}
          </div>
        </BaseCanvas>
      );

    case 'duotone':
      return (
        <BaseCanvas className="p-4">
          <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/10 text-xl font-black tracking-wider text-white" style={{ background: isAfter ? 'linear-gradient(135deg, #0f172a 0%, #0284c7 55%, #38bdf8 100%)' : 'linear-gradient(135deg, #334155 0%, #64748b 50%, #94a3b8 100%)' }}>
            {isAfter ? 'DUOTONE' : 'GRAYSCALE'}
          </div>
        </BaseCanvas>
      );

    case 'flat-vs-skeuomorphism':
      return (
        <BaseCanvas>
          <div
            className="flex h-28 w-28 items-center justify-center rounded-full"
            style={
              isAfter
                ? {
                    background: 'conic-gradient(from 180deg, #94a3b8, #334155, #cbd5e1, #1e293b, #94a3b8)',
                    boxShadow: '0 14px 28px rgba(0,0,0,0.8), inset 0 2px 3px rgba(255,255,255,0.65), inset 0 -4px 8px rgba(0,0,0,0.75)',
                    border: '3px solid #0f172a',
                  }
                : { background: '#475569' }
            }
          >
            <div className={`h-2 w-2 rounded-full ${isAfter ? 'bg-sky-300 -translate-y-8 shadow-[0_0_8px_#38BDF8]' : 'bg-slate-300 -translate-y-8'}`} />
          </div>
        </BaseCanvas>
      );

    case 'caustics':
      return (
        <BaseCanvas
          style={{
            background: isAfter
              ? 'radial-gradient(circle at 25% 35%, rgba(103,232,249,0.75), transparent 22%), radial-gradient(circle at 70% 60%, rgba(103,232,249,0.65), transparent 25%), radial-gradient(circle at 50% 25%, rgba(165,243,252,0.55), transparent 20%), #0e7490'
              : '#164e63',
          }}
        >
          <span className="rounded-lg bg-black/40 px-3 py-1 text-xs font-bold text-cyan-100">
            {isAfter ? 'Refracted Water Light Webs' : 'Flat Solid Teal'}
          </span>
        </BaseCanvas>
      );

    case 'motion-blur-shutter':
      return (
        <BaseCanvas className="bg-[#080a0f]">
          {!isAfter ? (
            <div className="flex gap-8">
              <div className="h-5 w-5 rounded-full bg-rose-500" />
              <div className="h-5 w-5 rounded-full bg-cyan-400" />
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="h-4 w-56 rounded-full bg-gradient-to-r from-transparent via-rose-500 to-rose-300 shadow-[0_0_18px_#f43f5e]" />
              <div className="h-4 w-64 rounded-full bg-gradient-to-r from-transparent via-cyan-400 to-white shadow-[0_0_18px_#22d3ee]" />
            </div>
          )}
        </BaseCanvas>
      );

    case 'grain-risograph':
    case 'film-grain':
      return (
        <BaseCanvas
          className="relative"
          style={{
            background: isAfter
              ? 'radial-gradient(circle at 30% 30%, #f472b6aa, #1e293b 65%), #0f172a'
              : 'linear-gradient(135deg, #334155, #1e293b)',
          }}
        >
          {isAfter && (
            <div
              className="absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.6) 1px, transparent 0)',
                backgroundSize: '4px 4px',
                backgroundPosition: '0 0, 2px 2px',
              }}
            />
          )}
          <span className="relative z-10 rounded-lg bg-black/50 px-3 py-1 text-xs font-bold text-white">
            {isAfter ? 'Tactile Analog Grain' : 'Sterile Flat Digital'}
          </span>
        </BaseCanvas>
      );

    case 'color-palette-restraint':
      return (
        <BaseCanvas className="p-6">
          {!isAfter ? (
            <div className="flex h-28 w-64 overflow-hidden rounded-xl border border-white/10">
              {['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'].map((c) => <div key={c} className="flex-1" style={{ backgroundColor: c }} />)}
            </div>
          ) : (
            <div className="flex h-28 w-64 overflow-hidden rounded-xl border border-white/10">
              <div className="flex w-[60%] items-end bg-[#0B0D11] p-2.5 font-mono text-[11px] text-slate-400">60%</div>
              <div className="flex w-[30%] items-end bg-[#1E293B] p-2.5 font-mono text-[11px] text-slate-200">30%</div>
              <div className="flex w-[10%] items-end justify-center bg-[#38BDF8] pb-2.5 font-mono text-[10px] font-bold text-black">10%</div>
            </div>
          )}
        </BaseCanvas>
      );

    case 'visual-hierarchy':
    case 'editorial-layout':
    case 'hero-section':
      return (
        <BaseCanvas className="p-6">
          {!isAfter ? (
            <div className="w-64 space-y-2 text-left text-sm text-slate-400">
              <div>Headline Title Here</div>
              <div>Supporting subheader copy here</div>
              <div>Body paragraph describing features</div>
              <div>Click button</div>
            </div>
          ) : (
            <div className="w-64 space-y-2 text-left">
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-400">Featured</div>
              <div className="text-2xl font-black leading-tight tracking-tight text-white">Headline First</div>
              <p className="text-xs text-slate-400">Clear size &amp; opacity hierarchy.</p>
              <span className="mt-2 inline-block rounded-lg bg-sky-400 px-3 py-1.5 text-[11px] font-bold text-[#0B0D11]">Primary Action</span>
            </div>
          )}
        </BaseCanvas>
      );

    case 'tabular-nums':
      return (
        <BaseCanvas className="flex-col gap-1.5 font-mono text-lg text-white">
          <div className={isAfter ? 'tabular-nums tracking-wider text-sky-300' : 'text-slate-400'}>1,111.11</div>
          <div className={isAfter ? 'tabular-nums tracking-wider text-white' : 'pl-3 text-slate-500'}>8,888.88</div>
        </BaseCanvas>
      );

    case 'halftone-pattern':
    case 'dithering-ordered-bayer':
      return (
        <BaseCanvas>
          <div className="h-36 w-64 rounded-xl border border-white/10" style={isAfter ? { backgroundImage: `radial-gradient(${accent} 2px, transparent 2px)`, backgroundSize: term.id === 'halftone-pattern' ? '10px 10px' : '6px 6px', backgroundColor: '#131720' } : { background: `linear-gradient(90deg, ${accent}44, #131720)` }} />
        </BaseCanvas>
      );

    case 'vignette':
      return (
        <BaseCanvas className="bg-gradient-to-br from-sky-800 via-slate-700 to-indigo-900">
          <div className="relative z-10 rounded-xl border border-white/25 bg-white/10 px-6 py-4 text-sm font-bold text-white">Center Focus</div>
          {isAfter && <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(circle at center, transparent 34%, rgba(0,0,0,0.88) 100%)' }} />}
        </BaseCanvas>
      );

    case 'rule-of-thirds':
      return (
        <BaseCanvas className="bg-[#0e1420]">
          <div className="relative h-40 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#131a29]">
            {isAfter && (
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                {[...Array(9)].map((_, i) => <div key={i} className="border border-pink-400/35" />)}
              </div>
            )}
            <div className={`absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full ${isAfter ? 'top-[33%] left-[66%] bg-pink-400 shadow-[0_0_22px_rgba(244,114,182,0.9)]' : 'top-1/2 left-1/2 bg-slate-500'}`} />
          </div>
        </BaseCanvas>
      );

    case 'kerning-tracking':
      return (
        <BaseCanvas className="flex-col gap-2">
          <div className={`text-2xl font-bold uppercase ${isAfter ? 'tracking-[0.28em] text-white' : 'tracking-[-0.06em] text-slate-400'}`}>LEXICON</div>
          <div className="font-mono text-[10px] text-slate-400">{isAfter ? 'tracking: +0.28em airy' : 'tracking: -0.06em cramped'}</div>
        </BaseCanvas>
      );

    case 'leading':
      return (
        <BaseCanvas className="px-8">
          <p className={`max-w-[240px] text-left text-xs ${isAfter ? 'leading-[1.85] text-slate-100' : 'leading-[0.9] text-slate-400'}`}>
            Generous line spacing makes paragraphs effortless to read without colliding lines.
          </p>
        </BaseCanvas>
      );

    case 'color-grading':
      return (
        <BaseCanvas className="p-4">
          <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/10" style={{ background: isAfter ? 'linear-gradient(125deg, #0d4f63 0%, #1e293b 45%, #ea580c 100%)' : 'linear-gradient(125deg, #2b2b2b 0%, #525252 50%, #8a8a8a 100%)' }}>
            <div className="rounded-lg border border-white/25 bg-black/35 px-4 py-2 text-xs font-bold text-white backdrop-blur">{isAfter ? 'Teal Shadows + Amber Highlights' : 'Uncorrected Flat Log'}</div>
          </div>
        </BaseCanvas>
      );

    case 'variable-fonts':
      return (
        <BaseCanvas className="flex-col gap-2">
          <div className={`text-3xl tracking-tight ${isAfter ? 'font-black text-white' : 'font-light text-slate-400'}`}>{isAfter ? 'Dynamic Weight' : 'Single Static'}</div>
        </BaseCanvas>
      );

    case 'drop-cap':
      return (
        <BaseCanvas className="px-7">
          {isAfter ? (
            <p className="max-w-[260px] text-left text-xs leading-relaxed text-slate-200">
              <span className="float-left mr-2.5 text-5xl font-black leading-[0.82] text-pink-400">L</span>
              ong articles feel inviting and editorial when anchored by an oversized opening glyph.
            </p>
          ) : (
            <p className="max-w-[260px] text-left text-xs leading-snug text-slate-400">Long articles feel like a dense boring wall of text with no entry point.</p>
          )}
        </BaseCanvas>
      );

    case 'stagger-animation':
    case 'kinetic-typography':
      return (
        <BaseCanvas className="flex-col gap-2 px-8">
          {['Design', 'With', 'Precision'].map((word, idx) => (
            <div key={word} className={`flex w-52 items-center justify-between rounded-lg border px-4 py-2 ${isAfter ? 'border-violet-400/45 bg-violet-500/20 text-white' : 'border-slate-700 bg-slate-800/70 text-slate-400'}`} style={isAfter ? { animation: 'staggerIn 2.6s cubic-bezier(0.16, 1, 0.3, 1) infinite', animationDelay: `${idx * 150}ms` } : undefined}>
              <span className="text-xs font-bold">{word}</span>
              <span className="font-mono text-[10px] text-violet-300">+{idx * 50}ms</span>
            </div>
          ))}
        </BaseCanvas>
      );

    case 'negative-space-framing':
      return (
        <BaseCanvas className="bg-[#0a0f18]">
          {isAfter ? (
            <svg viewBox="0 0 320 180" className="h-full w-full">
              <line x1="0" y1="180" x2="160" y2="85" stroke="#38BDF8" strokeWidth="2" opacity="0.7" />
              <line x1="320" y1="180" x2="160" y2="85" stroke="#38BDF8" strokeWidth="2" opacity="0.7" />
              <line x1="0" y1="0" x2="160" y2="85" stroke="#38BDF8" strokeWidth="1.5" opacity="0.4" />
              <line x1="320" y1="0" x2="160" y2="85" stroke="#38BDF8" strokeWidth="1.5" opacity="0.4" />
              <circle cx="160" cy="85" r="14" fill="#38BDF8" />
            </svg>
          ) : (
            <div className="h-7 w-7 rounded-full bg-slate-500" />
          )}
        </BaseCanvas>
      );

    default:
      return (
        <BaseCanvas className="p-6">
          <div
            className="relative flex h-40 w-64 flex-col justify-between overflow-hidden rounded-2xl border p-4"
            style={
              isAfter
                ? {
                    borderColor: accent,
                    background: `radial-gradient(circle at 85% 15%, ${accent}38, #131720 68%)`,
                    boxShadow: `0 16px 36px -12px ${accent}77`,
                  }
                : { borderColor: 'rgba(100,116,139,0.35)', background: '#17191f' }
            }
          >
            <div className="flex items-center justify-between">
              <span className="inline-block h-2.5 w-14 rounded-full" style={{ backgroundColor: isAfter ? accent : '#475569' }} />
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: isAfter ? accent : '#64748b' }}>
                {isAfter ? 'APPLIED' : 'PLAIN'}
              </span>
            </div>
            <div>
              <div className={`text-sm font-bold ${isAfter ? 'text-white' : 'text-slate-400'}`}>{term.title}</div>
              <div className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-slate-400">
                {isAfter ? term.summary : `Without this: "${term.replaces}"`}
              </div>
            </div>
          </div>
        </BaseCanvas>
      );
  }
}
