import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Plus,
  Check,
  Sparkles,
  GitFork,
  ArrowLeft,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, INTENT_HUBS } from '../data/categories';
import { getIntentGroupForTerm } from '../utils/slopMatcher';
import TermVisualDemo from './TermVisualDemo';

const WORLD_W = 1480;
const WORLD_H = 1040;
const CX = WORLD_W / 2;
const CY = WORLD_H / 2;

const DOMAIN_CARD_W = 196;
const DOMAIN_CARD_H = 142;
const TERM_CARD_W = 152;
const TERM_CARD_H = 114;

/**
 * Computes non-overlapping concentric orbit coordinates around (CX, CY).
 */
function computeOrbitPositions(items, { innerR = 250, outerR = 405, innerCap = 10 } = {}) {
  const n = items.length;
  if (n === 0) return [];
  if (n <= innerCap) {
    const r = Math.max(innerR, n * 31);
    return items.map((item, idx) => {
      const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
      return { item, x: CX + Math.cos(angle) * r, y: CY + Math.sin(angle) * r };
    });
  }

  const innerCount = Math.min(innerCap, Math.ceil(n * 0.42));
  const outerCount = n - innerCount;
  const positions = [];

  for (let i = 0; i < innerCount; i++) {
    const angle = (i / innerCount) * Math.PI * 2 - Math.PI / 2;
    positions.push({
      item: items[i],
      x: CX + Math.cos(angle) * innerR,
      y: CY + Math.sin(angle) * innerR,
    });
  }
  for (let i = 0; i < outerCount; i++) {
    const angle = (i / outerCount) * Math.PI * 2 - Math.PI / 2 + Math.PI / outerCount;
    positions.push({
      item: items[innerCount + i],
      x: CX + Math.cos(angle) * outerR,
      y: CY + Math.sin(angle) * outerR,
    });
  }
  return positions;
}

/**
 * Curved quadratic SVG path between two points.
 */
function curvedPath(x1, y1, x2, y2, bend = 0.08) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cx = mx - dy * bend;
  const cy = my + dx * bend;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

export default function KnowledgeGraph({
  terms,
  activeCategory,
  onSelectCategory,
  onOpenTerm,
  selectedTermIds,
  onToggleTrayTerm,
  searchQuery = '',
  spotlightTermIds = null,
  spotlightTitle = '',
  onClearSpotlight = null,
}) {
  const containerRef = useRef(null);
  const [focusedCatId, setFocusedCatId] = useState(
    activeCategory && activeCategory !== 'all' ? activeCategory : null
  );
  const [intentFilterId, setIntentFilterId] = useState('all');
  const [bridgesOnly, setBridgesOnly] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 0.9 });

  const panStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Sync external category filter if user clicks a domain filter outside the graph
  useEffect(() => {
    if (activeCategory && activeCategory !== 'all') {
      setFocusedCatId(activeCategory);
      setBridgesOnly(false);
    }
  }, [activeCategory]);

  // Precompute term -> intent group
  const termIntentMap = useMemo(() => {
    const map = new Map();
    terms.forEach((t) => map.set(t.id, getIntentGroupForTerm(t).id));
    return map;
  }, [terms]);

  // Pick a vivid representative visual preview term for each domain hub
  const domainPreviewTerm = useMemo(() => {
    const map = new Map();
    CATEGORIES.forEach((cat) => {
      const catTerms = terms.filter((t) => t.categories.includes(cat.id));
      const withImg = catTerms.find((t) => t.afterImg);
      map.set(cat.id, withImg || catTerms[0] || null);
    });
    return map;
  }, [terms]);

  const queryLower = searchQuery.trim().toLowerCase();
  const spotlightSet = useMemo(
    () => (spotlightTermIds && spotlightTermIds.length > 0 ? new Set(spotlightTermIds) : null),
    [spotlightTermIds]
  );

  // Determine mode: 'overview' (6 visual domain hubs) vs 'orbit' (focused terms)
  const isOrbitMode =
    Boolean(spotlightSet) ||
    bridgesOnly ||
    Boolean(queryLower) ||
    Boolean(focusedCatId) ||
    intentFilterId !== 'all';

  const focusedCategory = focusedCatId ? CATEGORY_MAP[focusedCatId] : null;
  const focusedIntent =
    intentFilterId !== 'all' ? INTENT_HUBS.find((h) => h.id === intentFilterId) : null;

  // Terms to display in orbit mode
  const orbitTerms = useMemo(() => {
    let list = terms;
    if (spotlightSet) {
      return list.filter((t) => spotlightSet.has(t.id));
    }
    if (bridgesOnly) {
      list = list.filter((t) => t.categories.length > 1);
    }
    if (focusedCatId) {
      list = list.filter((t) => t.categories.includes(focusedCatId));
    }
    if (intentFilterId !== 'all') {
      list = list.filter((t) => termIntentMap.get(t.id) === intentFilterId);
    }
    if (queryLower) {
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(queryLower) ||
          t.summary.toLowerCase().includes(queryLower) ||
          (t.slopTriggers || []).some((tr) => tr.toLowerCase().includes(queryLower))
      );
    }
    return list;
  }, [terms, spotlightSet, bridgesOnly, focusedCatId, intentFilterId, queryLower, termIntentMap]);

  // Overview positions for the 6 domain cards
  const domainOrbit = useMemo(() => {
    const rx = 365;
    const ry = 250;
    return CATEGORIES.map((cat, idx) => {
      const angle = (idx / CATEGORIES.length) * Math.PI * 2 - Math.PI / 2;
      const count = terms.filter((t) => t.categories.includes(cat.id)).length;
      return {
        cat,
        count,
        previewTerm: domainPreviewTerm.get(cat.id),
        x: CX + Math.cos(angle) * rx,
        y: CY + Math.sin(angle) * ry,
      };
    });
  }, [terms, domainPreviewTerm]);

  // Orbit positions for focused term cards
  const termOrbit = useMemo(() => {
    return computeOrbitPositions(orbitTerms, {
      innerR: 255,
      outerR: 430,
      innerCap: 9,
    });
  }, [orbitTerms]);

  const termPosMap = useMemo(() => {
    const map = new Map();
    termOrbit.forEach(({ item, x, y }) => map.set(item.id, { x, y }));
    return map;
  }, [termOrbit]);

  // Related term-to-term links inside the current orbit
  const relatedLinks = useMemo(() => {
    if (!isOrbitMode) return [];
    const seen = new Set();
    const out = [];
    orbitTerms.forEach((term) => {
      const p1 = termPosMap.get(term.id);
      if (!p1) return;
      (term.relatedTerms || []).forEach((relId) => {
        const p2 = termPosMap.get(relId);
        if (!p2) return;
        const key = [term.id, relId].sort().join('::');
        if (seen.has(key)) return;
        seen.add(key);
        out.push({ key, from: term.id, to: relId, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
      });
    });
    return out;
  }, [isOrbitMode, orbitTerms, termPosMap]);

  const overlapCount = useMemo(() => terms.filter((t) => t.categories.length > 1).length, [terms]);

  const fitToView = useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spanX = isOrbitMode && orbitTerms.length > 9 ? 1220 : 1080;
    const spanY = isOrbitMode && orbitTerms.length > 9 ? 1040 : 780;
    const k = Math.max(0.45, Math.min(1.06, Math.min(rect.width / spanX, rect.height / spanY)));
    setTransform({
      k,
      x: rect.width / 2 - CX * k,
      y: rect.height / 2 - CY * k,
    });
  }, [isOrbitMode, orbitTerms.length]);

  useEffect(() => {
    fitToView();
    window.addEventListener('resize', fitToView);
    return () => window.removeEventListener('resize', fitToView);
  }, [fitToView]);

  const handleBackToOverview = () => {
    setFocusedCatId(null);
    setBridgesOnly(false);
    setIntentFilterId('all');
    setHoveredId(null);
    if (onClearSpotlight && spotlightSet) onClearSpotlight();
    if (activeCategory !== 'all') onSelectCategory('all');
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    setTransform((prev) => {
      const nextK = Math.max(0.4, Math.min(2.0, prev.k * factor));
      const wx = (mx - prev.x) / prev.k;
      const wy = (my - prev.y) / prev.k;
      return { k: nextK, x: mx - wx * nextK, y: my - wy * nextK };
    });
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button, a, [data-card="true"]')) return;
    panStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: transform.x,
      origY: transform.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const st = panStateRef.current;
    if (!st.active) return;
    setTransform((prev) => ({
      ...prev,
      x: st.origX + (e.clientX - st.startX),
      y: st.origY + (e.clientY - st.startY),
    }));
  };

  const handlePointerUp = () => {
    panStateRef.current.active = false;
  };

  const centerTitle = spotlightSet
    ? spotlightTitle || 'Spotlight'
    : bridgesOnly && !focusedCategory
      ? 'Bridge Terms'
      : focusedCategory
        ? focusedCategory.label
        : focusedIntent
          ? focusedIntent.shortLabel
          : queryLower
            ? `"${searchQuery.trim()}"`
            : 'Visual Lexicon';

  const centerAccent = focusedCategory?.color || focusedIntent?.color || '#D94826';

  const hoveredNeighbors = useMemo(() => {
    if (!hoveredId || !isOrbitMode) return new Set();
    const s = new Set();
    relatedLinks.forEach((l) => {
      if (l.from === hoveredId) s.add(l.to);
      if (l.to === hoveredId) s.add(l.from);
    });
    return s;
  }, [hoveredId, isOrbitMode, relatedLinks]);

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="graph-grid-bg relative h-full w-full select-none overflow-hidden cursor-grab active:cursor-grabbing"
    >
      {/* Top Toolbar: Minimal editorial pill bar */}
      <div className="pointer-events-auto absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#141311]/12 bg-[#FAF8F4]/95 p-1.5 shadow-sm backdrop-blur-md">
          {isOrbitMode && (
            <button
              type="button"
              onClick={handleBackToOverview}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#141311]/15 bg-[#F5F2EB] px-2.5 py-1 text-[11px] font-semibold text-[#141311] transition-colors hover:border-[#141311] hover:bg-[#ECE7DC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Domains
            </button>
          )}

          {INTENT_HUBS.map((intent) => {
            const active = intentFilterId === intent.id;
            return (
              <button
                key={intent.id}
                type="button"
                onClick={() => {
                  setIntentFilterId((prev) => (prev === intent.id ? 'all' : intent.id));
                  if (spotlightSet && onClearSpotlight) onClearSpotlight();
                }}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                    : 'border-transparent bg-transparent text-[#5C5850] hover:bg-[#ECE7DC] hover:text-[#141311]'
                }`}
              >
                {intent.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[#141311]/12 bg-[#FAF8F4]/95 p-1.5 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              setBridgesOnly((v) => !v);
              setFocusedCatId(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              bridgesOnly
                ? 'border-[#D94826]/40 bg-[#D94826]/10 text-[#D94826]'
                : 'border-[#141311]/12 bg-[#F5F2EB] text-[#4A463F] hover:border-[#141311]/35 hover:text-[#141311]'
            }`}
          >
            <GitFork className="h-3.5 w-3.5" />
            Bridges ({overlapCount})
          </button>

          {spotlightSet && onClearSpotlight && (
            <button
              type="button"
              onClick={onClearSpotlight}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D94826]/40 bg-[#D94826] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#B9381B]"
            >
              <Sparkles className="h-3 w-3" />
              Clear Spotlight
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Transformed Spatial Stage */}
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left will-change-transform"
        style={{
          width: WORLD_W,
          height: WORLD_H,
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})`,
        }}
      >
        {/* SVG Orbit Rings & Connectors */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" width={WORLD_W} height={WORLD_H}>
          {!isOrbitMode ? (
            <>
              <ellipse
                cx={CX}
                cy={CY}
                rx={365}
                ry={250}
                fill="none"
                stroke="rgba(20,19,17,0.09)"
                strokeWidth="1.5"
                strokeDasharray="6 8"
              />
              {domainOrbit.map(({ cat, x, y }) => {
                const isHov = hoveredId === cat.id;
                return (
                  <path
                    key={`edge-${cat.id}`}
                    d={curvedPath(CX, CY, x, y, 0.04)}
                    fill="none"
                    stroke={cat.color}
                    strokeWidth={isHov ? 2.5 : 1.5}
                    opacity={hoveredId ? (isHov ? 0.85 : 0.14) : 0.32}
                    style={{ transition: 'opacity 180ms ease, stroke-width 180ms ease' }}
                  />
                );
              })}
            </>
          ) : (
            <>
              {/* Subtle guide rings */}
              {orbitTerms.length > 0 && (
                <circle
                  cx={CX}
                  cy={CY}
                  r={orbitTerms.length <= 9 ? Math.max(255, orbitTerms.length * 31) : 255}
                  fill="none"
                  stroke="rgba(20,19,17,0.08)"
                  strokeWidth="1.25"
                  strokeDasharray="5 7"
                />
              )}
              {orbitTerms.length > 9 && (
                <circle
                  cx={CX}
                  cy={CY}
                  r={430}
                  fill="none"
                  stroke="rgba(20,19,17,0.07)"
                  strokeWidth="1.25"
                  strokeDasharray="5 7"
                />
              )}

              {/* Radial edges from center hub to each term card */}
              {termOrbit.map(({ item, x, y }) => {
                const cat = CATEGORY_MAP[item.categories[0]];
                const edgeColor = focusedCategory?.color || cat?.color || '#D94826';
                const isHov = hoveredId === item.id;
                const isNeighbor = hoveredNeighbors.has(item.id);
                const opacity = hoveredId ? (isHov ? 0.9 : isNeighbor ? 0.45 : 0.08) : 0.28;
                return (
                  <path
                    key={`rad-${item.id}`}
                    d={curvedPath(CX, CY, x, y, 0.05)}
                    fill="none"
                    stroke={edgeColor}
                    strokeWidth={isHov ? 2.6 : 1.5}
                    opacity={opacity}
                    style={{ transition: 'opacity 160ms ease, stroke-width 160ms ease' }}
                  />
                );
              })}

              {/* Cross-term related links (shown subtly, bright on hover) */}
              {relatedLinks.map((l) => {
                const connected = hoveredId && (l.from === hoveredId || l.to === hoveredId);
                return (
                  <path
                    key={l.key}
                    d={curvedPath(l.x1, l.y1, l.x2, l.y2, 0.14)}
                    fill="none"
                    stroke="#D94826"
                    strokeWidth={connected ? 2 : 1}
                    strokeDasharray="4 4"
                    opacity={hoveredId ? (connected ? 0.85 : 0.03) : 0.12}
                    style={{ transition: 'opacity 160ms ease' }}
                  />
                );
              })}
            </>
          )}
        </svg>

        {/* Center Hub Node */}
        <div
          className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 bg-[#FAF8F4] px-6 text-center shadow-lg"
          style={{
            left: CX,
            top: CY,
            width: isOrbitMode ? 176 : 196,
            height: isOrbitMode ? 176 : 196,
            borderColor: centerAccent,
          }}
        >
          <span
            className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{ color: centerAccent }}
          >
            {isOrbitMode ? `${orbitTerms.length} terms` : `${terms.length} terms`}
          </span>
          <h2 className="font-display text-lg font-extrabold leading-tight text-[#141311]">
            {centerTitle}
          </h2>
          {isOrbitMode ? (
            <button
              type="button"
              onClick={handleBackToOverview}
              className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-[#141311]/15 bg-[#F5F2EB] px-2.5 py-1 text-[10.5px] font-semibold text-[#322F2B] transition-colors hover:border-[#141311] hover:text-[#141311]"
            >
              <ArrowLeft className="h-3 w-3" />
              Overview
            </button>
          ) : (
            <p className="mt-1.5 text-[11px] leading-snug text-[#5C5850]">
              Click any domain card to expand its visual orbit
            </p>
          )}
        </div>

        {/* OVERVIEW MODE: 6 Visual Domain Hub Cards */}
        {!isOrbitMode &&
          domainOrbit.map(({ cat, count, previewTerm, x, y }) => {
            const isDimmed = hoveredId && hoveredId !== cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                data-card="true"
                onClick={() => {
                  setFocusedCatId(cat.id);
                  setBridgesOnly(false);
                }}
                onMouseEnter={() => setHoveredId(cat.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  left: x - DOMAIN_CARD_W / 2,
                  top: y - DOMAIN_CARD_H / 2,
                  width: DOMAIN_CARD_W,
                  height: DOMAIN_CARD_H,
                  borderColor: hoveredId === cat.id ? cat.color : undefined,
                  opacity: isDimmed ? 0.55 : 1,
                }}
                className="pointer-events-auto group absolute flex flex-col overflow-hidden rounded-2xl border-2 border-[#141311]/12 bg-[#FAF8F4] text-left shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Visual thumbnail preview */}
                <div className="relative h-20 w-full shrink-0 overflow-hidden bg-[#0E1118]">
                  {previewTerm && (
                    <div
                      className="pointer-events-none origin-top-left"
                      style={{
                        width: 392,
                        height: 160,
                        transform: 'scale(0.5)',
                      }}
                    >
                      <TermVisualDemo term={previewTerm} variant="after" />
                    </div>
                  )}
                  <span
                    className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow"
                    style={{ backgroundColor: cat.color }}
                  >
                    {count}
                  </span>
                </div>

                {/* Label & hint */}
                <div className="flex flex-1 flex-col justify-center px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="truncate font-display text-xs font-bold text-[#141311]">
                      {cat.label}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[10px] text-[#5C5850]">
                    {cat.description}
                  </p>
                </div>
              </button>
            );
          })}

        {/* FOCUS ORBIT MODE: Visual Term Cards */}
        {isOrbitMode &&
          termOrbit.map(({ item, x, y }) => {
            const isSelected = selectedTermIds.includes(item.id);
            const primaryCat = CATEGORY_MAP[item.categories[0]];
            const isHov = hoveredId === item.id;
            const isNeighbor = hoveredNeighbors.has(item.id);
            const dimmed = hoveredId && !isHov && !isNeighbor;

            return (
              <div
                key={item.id}
                data-card="true"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  left: x - TERM_CARD_W / 2,
                  top: y - TERM_CARD_H / 2,
                  width: TERM_CARD_W,
                  height: TERM_CARD_H,
                  borderColor: isHov || isNeighbor ? primaryCat?.color || '#D94826' : undefined,
                  opacity: dimmed ? 0.35 : 1,
                }}
                className="pointer-events-auto group absolute flex flex-col overflow-hidden rounded-xl border border-[#141311]/15 bg-[#FAF8F4] shadow-sm transition-all duration-150 hover:z-10 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => onOpenTerm(item)}
                  className="relative h-[74px] w-full shrink-0 overflow-hidden bg-[#0E1118] text-left"
                >
                  <div
                    className="pointer-events-none origin-top-left"
                    style={{
                      width: 304,
                      height: 148,
                      transform: 'scale(0.5)',
                    }}
                  >
                    <TermVisualDemo term={item} variant="after" />
                  </div>
                  {/* Multi-domain bridge dots */}
                  <div className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-black/55 px-1.5 py-0.5 backdrop-blur-sm">
                    {item.categories.map((cid) => (
                      <span
                        key={cid}
                        title={CATEGORY_MAP[cid]?.label}
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: CATEGORY_MAP[cid]?.color }}
                      />
                    ))}
                  </div>
                </button>

                <div className="flex flex-1 items-center justify-between gap-1 px-2 py-1">
                  <button
                    type="button"
                    onClick={() => onOpenTerm(item)}
                    className="min-w-0 flex-1 truncate text-left font-display text-[11px] font-bold text-[#141311] hover:text-[#D94826]"
                  >
                    {item.title}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTrayTerm(item);
                    }}
                    title={isSelected ? 'Remove from prompt tray' : 'Add to prompt tray'}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      isSelected
                        ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                        : 'border-[#141311]/15 bg-[#F5F2EB] text-[#4A463F] hover:border-[#D94826] hover:bg-[#D94826] hover:text-white'
                    }`}
                  >
                    {isSelected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  </button>
                </div>
              </div>
            );
          })}

        {/* Empty state if filter matches 0 terms */}
        {isOrbitMode && orbitTerms.length === 0 && (
          <div
            className="pointer-events-auto absolute -translate-x-1/2 rounded-xl border border-[#141311]/15 bg-[#FAF8F4] px-5 py-3 text-center text-xs text-[#5C5850] shadow"
            style={{ left: CX, top: CY + 130 }}
          >
            No terms match this combination. Try switching the intent filter or returning to All Domains.
          </div>
        )}
      </div>

      {/* Bottom Left Compact Hint */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-20 hidden rounded-lg border border-[#141311]/12 bg-[#FAF8F4]/90 px-3 py-1.5 text-[11px] text-[#5C5850] backdrop-blur-md sm:block">
        {isOrbitMode
          ? 'Hover a card to trace related terms · Click preview to open · Scroll to zoom'
          : 'Drag to pan · Scroll to zoom · Click any domain to orbit its visual cards'}
      </div>

      {/* Bottom Right Zoom Controls */}
      <div className="pointer-events-auto absolute bottom-4 right-4 z-20 flex items-center gap-1 rounded-xl border border-[#141311]/12 bg-[#FAF8F4]/95 p-1 shadow-sm backdrop-blur-md">
        <button
          type="button"
          onClick={() =>
            setTransform((p) => ({ ...p, k: Math.max(0.4, p.k * 0.85) }))
          }
          aria-label="Zoom out"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4A463F] hover:bg-[#ECE7DC] hover:text-[#141311]"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <span className="w-10 text-center font-mono text-[10px] font-semibold text-[#5C5850]">
          {Math.round(transform.k * 100)}%
        </span>
        <button
          type="button"
          onClick={() =>
            setTransform((p) => ({ ...p, k: Math.min(2.0, p.k * 1.18) }))
          }
          aria-label="Zoom in"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4A463F] hover:bg-[#ECE7DC] hover:text-[#141311]"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-4 w-px bg-[#141311]/12" />
        <button
          type="button"
          onClick={fitToView}
          aria-label="Fit graph to view"
          title="Fit to view"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4A463F] hover:bg-[#ECE7DC] hover:text-[#141311]"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
