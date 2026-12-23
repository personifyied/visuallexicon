import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  PanelLeft,
  Grid3x3,
  Network,
  LayoutGrid,
  AlignLeft,
  Search,
  Wand2,
  X,
  ScanSearch,
} from 'lucide-react';
import termsData from './data/terms.json';
import { CATEGORIES } from './data/categories';
import SplitPaneExplorer from './components/SplitPaneExplorer';
import DomainIntentMatrix from './components/DomainIntentMatrix';
import KnowledgeGraph from './components/KnowledgeGraph';
import IntentGridView from './components/IntentGridView';
import AZIndexView from './components/AZIndexView';
import TermDetailModal from './components/TermDetailModal';
import SlopConverterDrawer from './components/SlopConverterDrawer';
import FloatingPromptTray from './components/FloatingPromptTray';

const STORAGE_KEY = 'lexicon-prompt-tray-v1';
const USAGE_KEY = 'lexicon-term-usage-v1';

const VIEW_MODES = [
  { id: 'explorer', label: 'Explorer', icon: PanelLeft },
  { id: 'matrix', label: 'Matrix', icon: Grid3x3 },
  { id: 'intent', label: 'Intent Grid', icon: LayoutGrid },
  { id: 'az', label: 'A–Z', icon: AlignLeft },
  { id: 'graph', label: 'Graph', icon: Network },
];

export default function App() {
  const readInitialParams = () => {
    try {
      const p = new URLSearchParams(window.location.search);
      const validViews = new Set(VIEW_MODES.map((m) => m.id));
      const v = p.get('view');
      const cat = p.get('cat');
      const sort = p.get('sort');
      const termId = p.get('term');
      return {
        view: v && validViews.has(v) ? v : 'explorer',
        cat: cat || 'all',
        sort: sort || 'popular',
        term: termId ? termsData.find((t) => t.id === termId) || null : null,
      };
    } catch {
      return { view: 'explorer', cat: 'all', sort: 'popular', term: null };
    }
  };

  const initial = useMemo(() => readInitialParams(), []);
  const [viewMode, setViewMode] = useState(initial.view);
  const [activeCategory, setActiveCategory] = useState(initial.cat);
  const [sortMode, setSortMode] = useState(initial.sort);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTerm, setActiveTerm] = useState(initial.term);
  const [slopOpen, setSlopOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('slop');
  const [slopInitialPhrase, setSlopInitialPhrase] = useState('looks flat');

  // Sync view, category, sort, and open term to URL for Back/Forward and shareable links
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      params.set('view', viewMode);
      if (activeCategory !== 'all') params.set('cat', activeCategory);
      else params.delete('cat');
      if (sortMode !== 'popular') params.set('sort', sortMode);
      else params.delete('sort');
      if (activeTerm?.id) params.set('term', activeTerm.id);
      else params.delete('term');
      const next = `${window.location.pathname}?${params.toString()}`;
      if (next !== `${window.location.pathname}${window.location.search}`) {
        window.history.replaceState(null, '', next);
      }
    } catch {
      // ignore history errors
    }
  }, [viewMode, activeCategory, sortMode, activeTerm]);

  useEffect(() => {
    const onPopState = () => {
      const next = readInitialParams();
      setViewMode(next.view);
      setActiveCategory(next.cat);
      setSortMode(next.sort);
      setActiveTerm(next.term);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [selectedTermIds, setSelectedTermIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [usageCounts, setUsageCounts] = useState(() => {
    try {
      const saved = localStorage.getItem(USAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedTermIds));
    } catch {
      // ignore
    }
  }, [selectedTermIds]);

  useEffect(() => {
    try {
      localStorage.setItem(USAGE_KEY, JSON.stringify(usageCounts));
    } catch {
      // ignore
    }
  }, [usageCounts]);

  const trackUsage = useCallback((termId) => {
    if (!termId) return;
    setUsageCounts((prev) => ({ ...prev, [termId]: (prev[termId] || 0) + 1 }));
  }, []);

  const handleOpenTerm = useCallback(
    (term) => {
      if (term?.id) trackUsage(term.id);
      setActiveTerm(term);
    },
    [trackUsage]
  );

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = termsData.filter((term) => {
      const catMatch =
        activeCategory === 'all' || term.categories.includes(activeCategory);
      if (!catMatch) return false;
      if (!q) return true;
      return (
        term.title.toLowerCase().includes(q) ||
        term.summary.toLowerCase().includes(q) ||
        (term.replaces || '').toLowerCase().includes(q) ||
        (term.slopTriggers || []).some((tr) => tr.toLowerCase().includes(q)) ||
        (term.visualCues || []).some((c) => c.toLowerCase().includes(q))
      );
    });

    if (sortMode === 'popular') {
      list.sort((a, b) => (b.popularity || 0) - (a.popularity || 0) || a.title.localeCompare(b.title));
    } else if (sortMode === 'used') {
      list.sort((a, b) => (usageCounts[b.id] || 0) - (usageCounts[a.id] || 0) || (b.popularity || 0) - (a.popularity || 0));
    } else if (sortMode === 'overlap') {
      list.sort((a, b) => b.categories.length - a.categories.length || (b.popularity || 0) - (a.popularity || 0));
    } else {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [activeCategory, searchQuery, sortMode, usageCounts]);

  const selectedTerms = useMemo(
    () =>
      selectedTermIds
        .map((id) => termsData.find((t) => t.id === id))
        .filter(Boolean),
    [selectedTermIds]
  );

  const toggleTrayTerm = useCallback(
    (term) => {
      trackUsage(term.id);
      setSelectedTermIds((prev) =>
        prev.includes(term.id)
          ? prev.filter((id) => id !== term.id)
          : [...prev, term.id]
      );
    },
    [trackUsage]
  );

  const handleSendToTray = useCallback((terms) => {
    setSelectedTermIds((prev) => {
      const next = new Set(prev);
      terms.forEach((t) => next.add(t.id));
      return Array.from(next);
    });
    setSlopOpen(false);
  }, []);

  const handleOpenSlopWithPhrase = useCallback((phrase) => {
    setSlopInitialPhrase(phrase);
    setDrawerTab('slop');
    setSlopOpen(true);
  }, []);

  const isFullHeightView = viewMode === 'graph' || viewMode === 'explorer';

  return (
    <div
      className={`flex flex-col bg-[#0B0D11] text-slate-100 ${
        isFullHeightView ? 'h-screen overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0D11]/90 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand */}
          <div className="flex shrink-0 items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-400/40 bg-[#131720]">
              <span className="h-2.5 w-2.5 rounded-sm bg-sky-400 rotate-45" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-sm font-bold tracking-tight text-white">Lexicon</h1>
                <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
                  {termsData.length} terms
                </span>
              </div>
              <p className="hidden text-[10px] text-slate-500 md:block">
                Visual Prompting Dictionary &amp; Slop Converter
              </p>
            </div>
          </div>

          {/* View Mode Switcher */}
          <nav
            aria-label="View mode"
            className="order-3 flex w-full items-center justify-center overflow-x-auto rounded-xl border border-white/[0.08] bg-[#131720] p-1 sm:order-2 sm:w-auto"
          >
            {VIEW_MODES.map(({ id, label, icon: Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                    active
                      ? 'bg-white text-[#0B0D11] shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Search + Action Drawers */}
          <div className="order-2 flex items-center gap-2 sm:order-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                aria-label="Search visual terms or vague phrases"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search terms..."
                className="w-36 rounded-xl border border-white/[0.08] bg-[#131720] py-1.5 pl-8 pr-7 text-xs text-slate-200 placeholder-slate-500 outline-none transition-colors focus:border-sky-400/50 focus:ring-2 focus:ring-sky-500/15 sm:w-48"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerTab('reverse');
                setSlopOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#131720] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
            >
              <ScanSearch className="h-3.5 w-3.5 text-sky-400" />
              <span className="hidden sm:inline">Reverse Lookup</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSlopInitialPhrase('looks flat');
                setDrawerTab('slop');
                setSlopOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-3 py-1.5 text-xs font-bold text-[#0B0D11] transition-colors hover:bg-sky-300"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span className="hidden xs:inline sm:inline">Slop Converter</span>
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.06] px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
              activeCategory === 'all'
                ? 'border-white/30 bg-white text-[#0B0D11]'
                : 'border-white/[0.08] bg-[#131720] text-slate-400 hover:border-white/20 hover:text-white'
            }`}
          >
            All ({termsData.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = termsData.filter((t) => t.categories.includes(cat.id)).length;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(active ? 'all' : cat.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition"
                style={
                  active
                    ? {
                        backgroundColor: cat.bg,
                        borderColor: cat.color,
                        color: cat.color,
                        boxShadow: `0 0 16px -6px ${cat.color}`,
                      }
                    : {
                        backgroundColor: '#131720',
                        borderColor: 'rgba(255,255,255,0.08)',
                        color: '#94a3b8',
                      }
                }
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
                <span>{cat.shortLabel}</span>
                <span className="font-mono text-[10px] opacity-65">{count}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className={isFullHeightView ? 'relative min-h-0 flex-1' : 'flex-1'}>
        {viewMode === 'explorer' && (
          <SplitPaneExplorer
            terms={filteredTerms}
            allTerms={termsData}
            selectedTermIds={selectedTermIds}
            onToggleTray={toggleTrayTerm}
            sortMode={sortMode}
            onChangeSortMode={setSortMode}
            usageCounts={usageCounts}
            onTrackUsage={trackUsage}
          />
        )}

        {viewMode === 'matrix' && (
          <DomainIntentMatrix
            terms={filteredTerms}
            selectedTermIds={selectedTermIds}
            onOpenTerm={handleOpenTerm}
            onToggleTray={toggleTrayTerm}
          />
        )}

        {viewMode === 'intent' && (
          <IntentGridView
            terms={filteredTerms}
            selectedTermIds={selectedTermIds}
            onOpenTerm={handleOpenTerm}
            onToggleTray={toggleTrayTerm}
            onOpenSlopWithPhrase={handleOpenSlopWithPhrase}
          />
        )}

        {viewMode === 'az' && (
          <AZIndexView
            terms={filteredTerms}
            selectedTermIds={selectedTermIds}
            onOpenTerm={handleOpenTerm}
            onToggleTray={toggleTrayTerm}
          />
        )}

        {viewMode === 'graph' && (
          <KnowledgeGraph
            terms={termsData}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            onOpenTerm={handleOpenTerm}
            onOpenSlopWithPhrase={handleOpenSlopWithPhrase}
            selectedTermIds={selectedTermIds}
            onToggleTrayTerm={toggleTrayTerm}
            searchQuery={searchQuery}
          />
        )}
      </main>

      {/* Floating Bottom Prompt Tray */}
      <FloatingPromptTray
        selectedTerms={selectedTerms}
        onRemoveTerm={(id) => setSelectedTermIds((prev) => prev.filter((item) => item !== id))}
        onClearAll={() => setSelectedTermIds([])}
        onOpenTerm={handleOpenTerm}
      />

      {/* Interactive Detail Modal */}
      <TermDetailModal
        term={activeTerm}
        allTerms={termsData}
        isSelected={activeTerm ? selectedTermIds.includes(activeTerm.id) : false}
        onClose={() => setActiveTerm(null)}
        onToggleTray={toggleTrayTerm}
        onOpenTerm={handleOpenTerm}
      />

      {/* Hero Slop Converter & Reverse Lookup Drawer */}
      <SlopConverterDrawer
        isOpen={slopOpen}
        onClose={() => setSlopOpen(false)}
        terms={termsData}
        initialTab={drawerTab}
        initialPhrase={slopInitialPhrase}
        initialDomain={activeCategory}
        selectedTermIds={selectedTermIds}
        onToggleTray={toggleTrayTerm}
        onOpenTerm={handleOpenTerm}
        onSendToTray={handleSendToTray}
      />
    </div>
  );
}
