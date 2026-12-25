import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { forceSimulation, forceLink, forceManyBody, forceCollide, forceX, forceY } from 'd3-force';
import { ZoomIn, ZoomOut, Maximize2, Plus, Check, Sparkles, GitFork, Minimize2, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, INTENT_HUBS } from '../data/categories';
import { getIntentGroupForTerm } from '../utils/slopMatcher';

const WIDTH = 1800;
const HEIGHT = 1120;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;

export default function KnowledgeGraph({
  terms,
  activeCategory,
  onSelectCategory,
  onOpenTerm,
  onOpenSlopWithPhrase,
  selectedTermIds,
  onToggleTrayTerm,
  searchQuery = '',
  spotlightTermIds = null,
  spotlightTitle = '',
  onClearSpotlight = null,
}) {
  const containerRef = useRef(null);
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const [hoveredId, setHoveredId] = useState(null);
  const [expandedHubIds, setExpandedHubIds] = useState(() => new Set());
  const [overlapOnly, setOverlapOnly] = useState(false);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 0.9 });

  const simRef = useRef(null);
  const nodePosCacheRef = useRef(new Map());
  const dragStateRef = useRef({
    mode: null,
    nodeId: null,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  // Precompute hub home positions so each domain & intent has its own spacious screen region
  const hubHomePositions = useMemo(() => {
    const map = new Map();
    CATEGORIES.forEach((cat, idx) => {
      const angle = (idx / CATEGORIES.length) * Math.PI * 2 - Math.PI / 2;
      map.set(`hub-${cat.id}`, {
        x: CX + Math.cos(angle) * 390,
        y: CY + Math.sin(angle) * 300,
      });
    });
    INTENT_HUBS.forEach((intent, idx) => {
      const angle = (idx / INTENT_HUBS.length) * Math.PI * 2 - Math.PI / 2 + 0.31;
      map.set(intent.id, {
        x: CX + Math.cos(angle) * 155,
        y: CY + Math.sin(angle) * 120,
      });
    });
    return map;
  }, []);

  // Precompute term -> primary intent hub
  const termIntentMap = useMemo(() => {
    const map = new Map();
    terms.forEach((t) => map.set(t.id, getIntentGroupForTerm(t).id));
    return map;
  }, [terms]);

  // Precompute hub term counts
  const hubCounts = useMemo(() => {
    const map = new Map();
    CATEGORIES.forEach((c) => {
      const count = terms.filter(
        (t) => t.categories.includes(c.id) && (!overlapOnly || t.categories.length > 1)
      ).length;
      map.set(`hub-${c.id}`, count);
    });
    INTENT_HUBS.forEach((intent) => {
      const count = terms.filter(
        (t) => termIntentMap.get(t.id) === intent.id && (!overlapOnly || t.categories.length > 1)
      ).length;
      map.set(intent.id, count);
    });
    return map;
  }, [terms, overlapOnly, termIntentMap]);

  const queryLower = searchQuery.trim().toLowerCase();
  const spotlightSet = useMemo(
    () => (spotlightTermIds && spotlightTermIds.length > 0 ? new Set(spotlightTermIds) : null),
    [spotlightTermIds]
  );

  // Determine which Term Nodes should be bloomed right now
  const visibleTerms = useMemo(() => {
    if (spotlightSet) {
      return terms.filter((t) => spotlightSet.has(t.id));
    }
    if (overlapOnly) {
      return terms.filter((t) => t.categories.length > 1);
    }
    if (queryLower) {
      return terms.filter(
        (t) =>
          t.title.toLowerCase().includes(queryLower) ||
          t.summary.toLowerCase().includes(queryLower) ||
          (t.slopTriggers || []).some((tr) => tr.toLowerCase().includes(queryLower))
      );
    }
    if (expandedHubIds.size === 0) return [];
    return terms.filter((t) => {
      const inCat = t.categories.some((catId) => expandedHubIds.has(`hub-${catId}`));
      const inIntent = expandedHubIds.has(termIntentMap.get(t.id));
      return inCat || inIntent;
    });
  }, [terms, spotlightSet, overlapOnly, queryLower, expandedHubIds, termIntentMap]);

  // Build visible graph topology
  const graphData = useMemo(() => {
    const rawNodes = [];
    const rawLinks = [];
    const visibleTermIds = new Set(visibleTerms.map((t) => t.id));

    // 6 Domain Concept Hubs
    CATEGORIES.forEach((cat) => {
      const id = `hub-${cat.id}`;
      const home = hubHomePositions.get(id);
      const cached = nodePosCacheRef.current.get(id);
      rawNodes.push({
        id,
        nodeType: 'category',
        catId: cat.id,
        label: cat.label,
        color: cat.color,
        count: hubCounts.get(id) || 0,
        isExpanded: expandedHubIds.has(id),
        homeX: home.x,
        homeY: home.y,
        x: cached?.x ?? home.x,
        y: cached?.y ?? home.y,
      });
    });

    // 5 Intent / Slop Hubs
    INTENT_HUBS.forEach((intent) => {
      const id = intent.id;
      const home = hubHomePositions.get(id);
      const cached = nodePosCacheRef.current.get(id);
      rawNodes.push({
        id,
        nodeType: 'intent',
        label: intent.shortLabel,
        rawLabel: intent.label,
        color: intent.color,
        count: hubCounts.get(id) || 0,
        isExpanded: expandedHubIds.has(id),
        homeX: home.x,
        homeY: home.y,
        x: cached?.x ?? home.x,
        y: cached?.y ?? home.y,
      });
    });

    // Subtle structural ring linking adjacent Concept Hubs for regional clarity
    CATEGORIES.forEach((cat, idx) => {
      const next = CATEGORIES[(idx + 1) % CATEGORIES.length];
      rawLinks.push({
        id: `ring--${cat.id}--${next.id}`,
        source: `hub-${cat.id}`,
        target: `hub-${next.id}`,
        linkType: 'backbone',
        color: 'rgba(255,255,255,0.06)',
      });
    });

    // Radially spawn visible Term Nodes around their parent hub
    visibleTerms.forEach((term, idx) => {
      const primaryCat = CATEGORY_MAP[term.categories[0]] || CATEGORIES[0];
      const expandedParentId =
        term.categories.map((c) => `hub-${c}`).find((hId) => expandedHubIds.has(hId)) ||
        (expandedHubIds.has(termIntentMap.get(term.id)) ? termIntentMap.get(term.id) : `hub-${primaryCat.id}`);

      const parentHome = hubHomePositions.get(expandedParentId) || { x: CX, y: CY };
      const cached = nodePosCacheRef.current.get(term.id);

      // Even radial angle around parent hub
      const angle = (idx / Math.max(1, visibleTerms.length)) * Math.PI * 2;
      const spawnDist = term.categories.length > 1 ? 120 : 155;

      rawNodes.push({
        id: term.id,
        nodeType: 'term',
        term,
        label: term.title,
        color: primaryCat.color,
        categories: term.categories,
        isBridge: term.categories.length > 1,
        homeX: parentHome.x + Math.cos(angle) * spawnDist,
        homeY: parentHome.y + Math.sin(angle) * spawnDist,
        x: cached?.x ?? parentHome.x + Math.cos(angle) * 28,
        y: cached?.y ?? parentHome.y + Math.sin(angle) * 28,
      });

      // Connect to all domain hubs it belongs to (multi-domain overlap!)
      term.categories.forEach((catId) => {
        const cat = CATEGORY_MAP[catId];
        rawLinks.push({
          id: `${term.id}--hub-${catId}`,
          source: term.id,
          target: `hub-${catId}`,
          linkType: 'category',
          color: cat?.color || '#38BDF8',
        });
      });

      // Connect to primary intent hub
      const iId = termIntentMap.get(term.id);
      if (iId && (!overlapOnly || expandedHubIds.has(iId))) {
        const ih = INTENT_HUBS.find((h) => h.id === iId);
        rawLinks.push({
          id: `${term.id}--${iId}`,
          source: term.id,
          target: iId,
          linkType: 'intent',
          color: ih?.color || '#A78BFA',
        });
      }
    });

    // Subtle related term-to-term links when both are visible
    const seenPairs = new Set();
    visibleTerms.forEach((term) => {
      (term.relatedTerms || []).slice(0, 2).forEach((relId) => {
        if (!visibleTermIds.has(relId)) return;
        const pairKey = [term.id, relId].sort().join('::');
        if (seenPairs.has(pairKey)) return;
        seenPairs.add(pairKey);
        rawLinks.push({
          id: `rel--${pairKey}`,
          source: term.id,
          target: relId,
          linkType: 'related',
          color: 'rgba(148,163,184,0.35)',
        });
      });
    });

    return { rawNodes, rawLinks };
  }, [visibleTerms, hubHomePositions, hubCounts, expandedHubIds, overlapOnly, termIntentMap]);

  // Run d3-force simulation with smooth radial damping
  useEffect(() => {
    const simNodes = graphData.rawNodes.map((n) => ({ ...n }));
    const simLinks = graphData.rawLinks.map((l) => ({ ...l }));

    const sim = forceSimulation(simNodes)
      .force(
        'link',
        forceLink(simLinks)
          .id((d) => d.id)
          .distance((d) => {
            if (d.linkType === 'backbone') return 360;
            if (d.linkType === 'category') return overlapOnly ? 195 : 155;
            if (d.linkType === 'intent') return 190;
            return 100;
          })
          .strength((d) => {
            if (d.linkType === 'backbone') return 0.02;
            if (d.linkType === 'category') return overlapOnly ? 0.18 : 0.34;
            if (d.linkType === 'intent') return 0.12;
            return 0.08;
          })
      )
      .force(
        'charge',
        forceManyBody().strength((d) => {
          if (d.nodeType === 'category') return -820;
          if (d.nodeType === 'intent') return -500;
          return -290;
        })
      )
      .force('x', forceX((d) => d.homeX).strength((d) => (d.nodeType === 'term' ? 0.04 : 0.36)))
      .force('y', forceY((d) => d.homeY).strength((d) => (d.nodeType === 'term' ? 0.04 : 0.36)))
      .force(
        'collide',
        forceCollide()
          .radius((d) => {
            if (d.nodeType === 'category') return 78;
            if (d.nodeType === 'intent') return 66;
            return d.isBridge ? 42 : 36;
          })
          .strength(0.92)
      )
      .alpha(0.75)
      .alphaDecay(0.035)
      .velocityDecay(0.42);

    setNodes([...simNodes]);
    setLinks([...simLinks]);

    sim.on('tick', () => {
      simNodes.forEach((n) => {
        nodePosCacheRef.current.set(n.id, { x: n.x, y: n.y });
      });
      setNodes([...simNodes]);
      setLinks([...simLinks]);
    });

    simRef.current = sim;
    return () => {
      sim.stop();
      simRef.current = null;
    };
  }, [graphData, overlapOnly]);

  const fitToView = useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const targetSpanX = overlapOnly || expandedHubIds.size > 2 ? 1560 : 1220;
    const targetSpanY = overlapOnly || expandedHubIds.size > 2 ? 980 : 820;
    const k = Math.max(0.48, Math.min(1.08, Math.min(rect.width / targetSpanX, rect.height / targetSpanY)));
    setTransform({
      k,
      x: rect.width / 2 - CX * k,
      y: rect.height / 2 - CY * k,
    });
  }, [overlapOnly, expandedHubIds.size]);

  useEffect(() => {
    fitToView();
    window.addEventListener('resize', fitToView);
    return () => window.removeEventListener('resize', fitToView);
  }, [fitToView]);

  // Adjacency for hover spotlighting
  const adjacency = useMemo(() => {
    const map = new Map();
    links.forEach((l) => {
      if (l.linkType === 'backbone') return;
      const s = typeof l.source === 'object' ? l.source.id : l.source;
      const t = typeof l.target === 'object' ? l.target.id : l.target;
      if (!map.has(s)) map.set(s, new Set());
      if (!map.has(t)) map.set(t, new Set());
      map.get(s).add(t);
      map.get(t).add(s);
    });
    return map;
  }, [links]);

  // Hubs linked to the spotlighted archetype cluster
  const spotlightHubIds = useMemo(() => {
    if (!spotlightSet) return null;
    const hubs = new Set();
    terms.forEach((t) => {
      if (!spotlightSet.has(t.id)) return;
      t.categories.forEach((c) => hubs.add(`hub-${c}`));
      const intentId = termIntentMap.get(t.id);
      if (intentId) hubs.add(intentId);
    });
    return hubs;
  }, [spotlightSet, terms, termIntentMap]);

  const isNodeInSpotlight = useCallback(
    (node) => {
      if (!spotlightSet) return true;
      if (node.nodeType === 'term') return spotlightSet.has(node.id);
      return spotlightHubIds?.has(node.id) ?? false;
    },
    [spotlightSet, spotlightHubIds]
  );

  const isNodeVisibleByFilter = useCallback(
    (node) => {
      if (activeCategory === 'all') return true;
      if (node.nodeType === 'category') return node.catId === activeCategory;
      if (node.nodeType === 'intent') return true;
      return node.categories?.includes(activeCategory);
    },
    [activeCategory]
  );

  const toggleHubExpanded = useCallback((hubId) => {
    setOverlapOnly(false);
    setExpandedHubIds((prev) => {
      const next = new Set(prev);
      if (next.has(hubId)) next.delete(hubId);
      else next.add(hubId);
      return next;
    });
  }, []);

  const handleBloomAll = () => {
    setOverlapOnly(false);
    setExpandedHubIds(new Set(CATEGORIES.map((c) => `hub-${c.id}`)));
  };

  const handleCollapseAll = () => {
    setOverlapOnly(false);
    setExpandedHubIds(new Set());
  };

  const hoveredNeighbors = hoveredId ? adjacency.get(hoveredId) || new Set() : null;
  const hoveredNode = useMemo(() => nodes.find((n) => n.id === hoveredId), [nodes, hoveredId]);
  const overlapCount = useMemo(() => terms.filter((t) => t.categories.length > 1).length, [terms]);

  // Wheel zoom centered on pointer
  const handleWheel = (e) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const delta = e.deltaY < 0 ? 1.12 : 0.89;
    setTransform((prev) => {
      const nextK = Math.max(0.35, Math.min(2.4, prev.k * delta));
      const worldX = (mx - prev.x) / prev.k;
      const worldY = (my - prev.y) / prev.k;
      return { k: nextK, x: mx - worldX * nextK, y: my - worldY * nextK };
    });
  };

  const handleCanvasPointerDown = (e) => {
    if (e.target.closest('[data-node="true"]')) return;
    dragStateRef.current = {
      mode: 'pan',
      nodeId: null,
      startX: e.clientX,
      startY: e.clientY,
      origX: transform.x,
      origY: transform.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleNodePointerDown = (e, node) => {
    e.stopPropagation();
    dragStateRef.current = {
      mode: 'node',
      nodeId: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y,
      moved: false,
    };
    node.fx = node.x;
    node.fy = node.y;
    simRef.current?.alphaTarget(0.22).restart();
    containerRef.current?.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const st = dragStateRef.current;
    if (!st.mode) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) st.moved = true;

    if (st.mode === 'pan') {
      setTransform((prev) => ({ ...prev, x: st.origX + dx, y: st.origY + dy }));
    } else if (st.mode === 'node') {
      const target = simRef.current?.nodes().find((n) => n.id === st.nodeId);
      if (target) {
        target.fx = st.origX + dx / transform.k;
        target.fy = st.origY + dy / transform.k;
      }
    }
  };

  const handlePointerUp = () => {
    const st = dragStateRef.current;
    if (st.mode === 'node') {
      const target = simRef.current?.nodes().find((n) => n.id === st.nodeId);
      if (target) {
        target.fx = null;
        target.fy = null;
        if (!st.moved) {
          if (target.nodeType === 'term') {
            onOpenTerm(target.term);
          } else if (target.nodeType === 'category') {
            toggleHubExpanded(target.id);
            if (activeCategory !== 'all' && activeCategory !== target.catId) {
              onSelectCategory('all');
            }
          } else if (target.nodeType === 'intent') {
            toggleHubExpanded(target.id);
          }
        }
      }
      simRef.current?.alphaTarget(0);
    }
    dragStateRef.current = { mode: null, nodeId: null, startX: 0, startY: 0, origX: 0, origY: 0, moved: false };
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="graph-grid-bg relative h-full w-full overflow-hidden select-none cursor-grab active:cursor-grabbing"
    >
      {/* Floating Spotlight Banner (Top Left) */}
      {spotlightSet && (
        <div className="pointer-events-auto absolute left-4 top-4 z-20 flex items-center gap-2 rounded-xl border border-[#D94826]/40 bg-[#131720]/95 px-3 py-2 text-xs text-white shadow-xl backdrop-blur-xl">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D94826]" />
          <span>
            Spotlight: <strong>{spotlightTitle || `${spotlightSet.size} terms`}</strong>
            <span className="ml-1.5 text-slate-400">({spotlightSet.size} linked)</span>
          </span>
          {onClearSpotlight && (
            <button
              type="button"
              onClick={onClearSpotlight}
              aria-label="Clear graph spotlight"
              className="ml-1 inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10.5px] font-semibold text-white hover:bg-white/20"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
      )}

      {/* Floating Graph Toolbar (Top Right) */}
      <div className="pointer-events-auto absolute top-4 right-4 z-20 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#131720]/90 p-1.5 backdrop-blur-xl shadow-xl">
        <button
          type="button"
          onClick={() => setOverlapOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
            overlapOnly
              ? 'border-amber-400/60 bg-amber-500/20 text-amber-200 shadow-[0_0_16px_-4px_rgba(251,191,36,0.55)]'
              : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
          }`}
        >
          <GitFork className="h-3.5 w-3.5" />
          Show Overlap Only ({overlapCount})
        </button>

        {expandedHubIds.size > 0 || overlapOnly ? (
          <button
            type="button"
            onClick={handleCollapseAll}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Collapse
          </button>
        ) : (
          <button
            type="button"
            onClick={handleBloomAll}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            Bloom All
          </button>
        )}
      </div>

      {/* SVG Scene */}
      <svg className="block h-full w-full">
        <defs>
          <filter id="hubGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>
          {/* Soft Regional Aura Circles behind the 6 Concept Hubs */}
          {CATEGORIES.map((cat) => {
            const hub = nodes.find((n) => n.id === `hub-${cat.id}`);
            if (!hub) return null;
            const expanded = expandedHubIds.has(hub.id);
            return (
              <circle
                key={`aura-${cat.id}`}
                cx={hub.x}
                cy={hub.y}
                r={expanded ? 190 : 120}
                fill={cat.color}
                opacity={expanded ? 0.055 : 0.035}
                className="pointer-events-none"
                style={{ transition: 'r 400ms cubic-bezier(0.16,1,0.3,1), opacity 300ms ease' }}
              />
            );
          })}

          {/* Edges */}
          {links.map((link) => {
            const s = typeof link.source === 'object' ? link.source : null;
            const t = typeof link.target === 'object' ? link.target : null;
            if (!s || !t) return null;

            if (link.linkType === 'backbone') {
              return (
                <line
                  key={link.id}
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={link.color}
                  strokeWidth={1}
                  strokeDasharray="6 8"
                  opacity={hoveredId ? 0.08 : 0.5}
                />
              );
            }

            const bothInFilter = isNodeVisibleByFilter(s) && isNodeVisibleByFilter(t);
            const bothInSpotlight = isNodeInSpotlight(s) && isNodeInSpotlight(t);
            const isConnectedToHover = hoveredId && (s.id === hoveredId || t.id === hoveredId);

            let opacity = link.linkType === 'category' ? 0.42 : link.linkType === 'intent' ? 0.3 : 0.2;
            let strokeWidth = link.linkType === 'category' ? 1.8 : 1.2;

            if (!bothInFilter) opacity = 0.04;
            else if (spotlightSet && !bothInSpotlight) opacity = 0.12;
            else if (spotlightSet && bothInSpotlight) {
              opacity = 0.85;
              strokeWidth = link.linkType === 'category' ? 2.4 : 1.8;
            } else if (hoveredId) {
              opacity = isConnectedToHover ? 0.96 : 0.06;
              if (isConnectedToHover) strokeWidth = link.linkType === 'category' ? 2.8 : 2;
            }

            return (
              <line
                key={link.id}
                x1={s.x}
                y1={s.y}
                x2={t.x}
                y2={t.y}
                stroke={link.color}
                strokeWidth={strokeWidth}
                strokeDasharray={link.linkType === 'intent' ? '4 4' : undefined}
                opacity={opacity}
                style={{ transition: 'opacity 180ms ease, stroke-width 180ms ease' }}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const inFilter = isNodeVisibleByFilter(node);
            const inSpotlight = isNodeInSpotlight(node);
            const isHovered = hoveredId === node.id;
            const isNeighbor = hoveredNeighbors?.has(node.id);
            const isSelected = node.nodeType === 'term' && selectedTermIds.includes(node.id);

            let opacity = 1;
            if (!inFilter) opacity = 0.14;
            else if (spotlightSet && !inSpotlight) opacity = 0.15;
            else if (hoveredId && !isHovered && !isNeighbor) opacity = 0.16;

            if (node.nodeType === 'category') {
              const r = node.isExpanded ? 46 : 42;
              return (
                <g
                  key={node.id}
                  data-node="true"
                  transform={`translate(${node.x}, ${node.y})`}
                  opacity={opacity}
                  onPointerDown={(e) => handleNodePointerDown(e, node)}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="cursor-pointer"
                  style={{ transition: 'opacity 180ms ease' }}
                >
                  <circle
                    r={r + 14}
                    fill={node.color}
                    opacity={isHovered || node.isExpanded ? 0.28 : 0.14}
                    filter="url(#hubGlow)"
                  />
                  <circle
                    r={r}
                    fill="#FAF8F4"
                    stroke={node.color}
                    strokeWidth={node.isExpanded ? 3.2 : isHovered ? 2.8 : 2}
                  />
                  <text
                    y={-2}
                    textAnchor="middle"
                    fill="#141311"
                    fontSize="12.5"
                    fontWeight="700"
                    className="pointer-events-none"
                  >
                    {node.label.split(' ')[0]}
                  </text>
                  <text
                    y={14}
                    textAnchor="middle"
                    fill={node.color}
                    fontSize="10"
                    fontWeight="600"
                    className="pointer-events-none"
                  >
                    {node.isExpanded ? 'Collapse −' : `${node.count} terms +`}
                  </text>
                  <text
                    y={r + 20}
                    textAnchor="middle"
                    fill={node.color}
                    fontSize="11"
                    fontWeight="700"
                    letterSpacing="0.06em"
                    className="pointer-events-none uppercase"
                  >
                    {node.label}
                  </text>
                </g>
              );
            }

            if (node.nodeType === 'intent') {
              return (
                <g
                  key={node.id}
                  data-node="true"
                  transform={`translate(${node.x}, ${node.y})`}
                  opacity={opacity}
                  onPointerDown={(e) => handleNodePointerDown(e, node)}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="cursor-pointer"
                  style={{ transition: 'opacity 180ms ease' }}
                >
                  <rect
                    x={-68}
                    y={-21}
                    width={136}
                    height={42}
                    rx={21}
                    fill={node.isExpanded ? '#ECE7DC' : '#FAF8F4'}
                    stroke={node.color}
                    strokeWidth={node.isExpanded || isHovered ? 2.4 : 1.5}
                    strokeDasharray={node.isExpanded ? undefined : '4 3'}
                  />
                  <text
                    y={-1}
                    textAnchor="middle"
                    fill={node.color}
                    fontSize="11.5"
                    fontWeight="700"
                    className="pointer-events-none"
                  >
                    {node.label}
                  </text>
                  <text
                    y={13}
                    textAnchor="middle"
                    fill="#5C5850"
                    fontSize="9.5"
                    fontWeight="500"
                    className="pointer-events-none"
                  >
                    {node.isExpanded ? 'Collapse −' : `${node.count} fixes +`}
                  </text>
                </g>
              );
            }

            // Term Node
            const r = node.isBridge ? 13 : 10;
            return (
              <g
                key={node.id}
                data-node="true"
                transform={`translate(${node.x}, ${node.y})`}
                opacity={opacity}
                onPointerDown={(e) => handleNodePointerDown(e, node)}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
                style={{ transition: 'opacity 180ms ease' }}
              >
                {node.isBridge && (
                  <circle
                    r={r + 6}
                    fill="none"
                    stroke={node.color}
                    strokeWidth={1.3}
                    strokeDasharray="3 2"
                    opacity={isHovered ? 0.9 : 0.5}
                  />
                )}
                <circle
                  r={isHovered ? r + 3 : r}
                  fill={isSelected ? node.color : '#FAF8F4'}
                  stroke={isSelected ? '#141311' : node.color}
                  strokeWidth={isHovered || isSelected ? 2.6 : 2}
                />
                <g transform={`translate(0, ${r + 16})`}>
                  <text
                    textAnchor="middle"
                    fill="#F5F2EB"
                    stroke="#F5F2EB"
                    strokeWidth="4.5"
                    fontSize={isHovered ? '12.5' : '11'}
                    fontWeight={isHovered ? '700' : '600'}
                    className="pointer-events-none"
                  >
                    {node.label}
                  </text>
                  <text
                    textAnchor="middle"
                    fill={isHovered ? '#141311' : '#322F2B'}
                    fontSize={isHovered ? '12.5' : '11'}
                    fontWeight={isHovered ? '700' : '600'}
                    className="pointer-events-none"
                  >
                    {node.label}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Bottom-left Graph Legend */}
      <div className="pointer-events-auto absolute bottom-20 left-4 z-20 flex flex-col gap-1.5 sm:bottom-5">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#131720]/90 px-3 py-2 text-[11px] text-slate-300 backdrop-blur-md">
          <span className="font-semibold text-white">
            {overlapOnly
              ? `Overlap Bridges (${visibleTerms.length})`
              : expandedHubIds.size === 0 && !queryLower
              ? '11 Hubs — Click any hub to bloom'
              : `${visibleTerms.length} of ${terms.length} terms visible`}
          </span>
          <span className="text-white/20">•</span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full border border-dashed border-sky-400" />
            Multi-domain bridge
          </span>
        </div>
        <div className="hidden pl-1 text-[10px] text-slate-500 sm:block">
          Click a Domain or Intent hub to radially bloom/collapse its terms • Drag nodes • Scroll to zoom
        </div>
      </div>

      {/* Bottom-right Zoom Controls */}
      <div className="pointer-events-auto absolute bottom-20 right-4 z-20 flex flex-col gap-1.5 rounded-xl border border-white/10 bg-[#131720]/90 p-1.5 backdrop-blur-md sm:bottom-5">
        <button
          type="button"
          onClick={() => setTransform((p) => ({ ...p, k: Math.min(2.4, p.k * 1.2) }))}
          title="Zoom in"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setTransform((p) => ({ ...p, k: Math.max(0.35, p.k * 0.82) }))}
          title="Zoom out"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={fitToView}
          title="Reset view"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Hover Tooltip for Term Node */}
      {hoveredNode && hoveredNode.nodeType === 'term' && (
        <div className="pointer-events-none absolute top-4 left-4 z-20 max-w-xs rounded-2xl border border-white/12 bg-[#131720]/95 p-4 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-wrap items-center gap-1.5">
            {hoveredNode.term.categories.map((catId) => {
              const cat = CATEGORY_MAP[catId];
              return (
                <span
                  key={catId}
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: cat?.bg, color: cat?.color, border: `1px solid ${cat?.border}` }}
                >
                  {cat?.shortLabel}
                </span>
              );
            })}
          </div>
          <h3 className="mt-2 text-sm font-bold text-white">{hoveredNode.term.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{hoveredNode.term.summary}</p>
          <div className="mt-2 flex items-center gap-2 text-[10px]">
            <span className="rounded bg-white/5 px-2 py-0.5 text-slate-400">
              Replaces: &ldquo;{hoveredNode.term.replaces}&rdquo;
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-[10px] font-medium text-sky-300">
            <span>Click for Before/After slider</span>
            {selectedTermIds.includes(hoveredNode.id) ? (
              <span className="inline-flex items-center gap-0.5 text-emerald-300">
                <Check className="h-3 w-3" /> In Tray
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-slate-400">
                <Plus className="h-3 w-3" /> Add inside
              </span>
            )}
          </div>
        </div>
      )}

      {/* Pinned action bar for expanded Intent Hubs (never vanishes on hover move) */}
      {(() => {
        const activeIntent = INTENT_HUBS.find((h) => expandedHubIds.has(h.id));
        if (!activeIntent) return null;
        return (
          <div className="pointer-events-auto absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 rounded-xl border border-white/12 bg-[#131720]/95 px-3 py-2 shadow-xl backdrop-blur-xl">
            <span className="text-xs font-semibold text-white">{activeIntent.shortLabel} expanded</span>
            <button
              type="button"
              onClick={() => onOpenSlopWithPhrase(activeIntent.label)}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-400 px-2.5 py-1 text-[11px] font-bold text-[#0B0D11] transition-colors hover:bg-sky-300"
            >
              <Sparkles className="h-3 w-3" />
              Open in Slop Converter
            </button>
          </div>
        );
      })()}
    </div>
  );
}
