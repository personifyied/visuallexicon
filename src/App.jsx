import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  PanelLeft,
  Grid3x3,
  Network,
  AlignLeft,
  Search,
  Wand2,
  X,
  ScanSearch,
  BookImage,
  Sun,
  Moon,
} from 'lucide-react';
import termsData from './data/terms.json';
import archetypesData from './data/archetypes.json';
import SplitPaneExplorer from './components/SplitPaneExplorer';
import DomainIntentMatrix from './components/DomainIntentMatrix';
import KnowledgeGraph from './components/KnowledgeGraph';
import AZIndexView from './components/AZIndexView';
import ReferencesView from './components/ReferencesView';
import TermDetailModal from './components/TermDetailModal';
import SlopConverterDrawer from './components/SlopConverterDrawer';
import FloatingPromptTray from './components/FloatingPromptTray';

const STORAGE_KEY = 'lexicon-prompt-tray-v1';
const USAGE_KEY = 'lexicon-term-usage-v1';
const THEME_KEY = 'lexicon-theme';

const VIEW_MODES = [
  { id: 'explorer', label: 'Explorer', icon: PanelLeft },
  { id: 'matrix', label: 'Matrix', icon: Grid3x3 },
  { id: 'az', label: 'Index', icon: AlignLeft },
  { id: 'references', label: 'References', icon: BookImage },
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
  const searchInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Global Cmd+K / Ctrl+K shortcut to focus search (inspired by Linear Dark SaaS archetype)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const [activeTerm, setActiveTerm] = useState(initial.term);
  const [slopOpen, setSlopOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('slop');
  const [slopInitialPhrase, setSlopInitialPhrase] = useState('looks flat');
  const [graphSpotlight, setGraphSpotlight] = useState(null);
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Scroll back to top whenever switching views (so Index never hides its letter bar)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [viewMode]);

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
      // ignore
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
        viewMode === 'matrix' || activeCategory === 'all' || term.categories.includes(activeCategory);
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
  }, [viewMode, activeCategory, searchQuery, sortMode, usageCounts]);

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

  const handleLoadArchetypeIntoTray = useCallback((terms) => {
    setSelectedTermIds((prev) => {
      const next = new Set(prev);
      terms.forEach((t) => {
        if (t?.id) next.add(t.id);
      });
      return Array.from(next);
    });
  }, []);

  const handleViewArchetypeOnGraph = useCallback((arch) => {
    setActiveCategory('all');
    setGraphSpotlight({ title: arch.title, termIds: arch.termIds || [] });
    setViewMode('graph');
  }, []);

  const isFullHeightView = viewMode === 'graph' || viewMode === 'explorer';
  const hasTray = selectedTerms.length > 0;

  return (
    <div
      className={`drafting-paper flex flex-col text-[#141311] ${
        isFullHeightView ? 'h-screen overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Single Compact Sticky Top Bar (redundant 2nd filter strip removed!) */}
      <header className="sticky top-0 z-30 border-b border-[#141311]/12 bg-[#FAF8F4]/95 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2 sm:px-6">
          {/* Brand */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#141311]">
              <span className="h-2 w-2 rotate-45 bg-[#D94826]" />
            </div>
            <div className="flex items-baseline gap-2">
              <h1 className="font-serif text-xl font-normal tracking-tight text-[#141311]">Lexicon</h1>
              <span className="hidden rounded border border-[#141311]/20 bg-[#ECE7DC] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#322F2B] sm:inline">
                {termsData.length} terms
              </span>
            </div>
          </div>

          {/* 3 Primary Views + Graph */}
          <nav
            aria-label="View mode"
            className="order-3 flex w-full items-center justify-center rounded-lg border border-[#141311]/12 bg-[#ECE7DC] p-0.5 sm:order-2 sm:w-auto"
          >
            {VIEW_MODES.map(({ id, label, icon: Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:flex-initial sm:px-3 ${
                    active
                      ? 'bg-[#141311] text-[#FAF8F4]'
                      : 'text-[#5C5850] hover:text-[#141311]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Search + Action Drawers */}
          <div className="order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E685E]" />
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Search visual terms or vague phrases"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-28 rounded-lg border border-[#141311]/15 bg-[#FAF8F4] py-1.5 pl-8 pr-6 text-xs text-[#141311] placeholder-[#6E685E] outline-none transition-colors focus:border-[#D94826] sm:w-44 lg:pr-12"
              />
              {!searchQuery && (
                <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-[#141311]/15 bg-[#ECE7DC] px-1 py-0.5 font-mono text-[9px] font-medium text-[#5C5850] lg:inline">
                  Ctrl K
                </kbd>
              )}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E685E] hover:text-[#141311]"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#141311]/20 bg-[#FAF8F4] text-[#141311] transition-colors hover:border-[#141311] hover:bg-[#ECE7DC]"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-[#322F2B]" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setDrawerTab('reverse');
                setSlopOpen(true);
              }}
              aria-label="Open Reverse Lookup"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#141311]/20 bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-semibold text-[#141311] transition-colors hover:border-[#141311] hover:bg-[#ECE7DC]"
            >
              <ScanSearch className="h-3.5 w-3.5 text-[#D94826]" />
              <span className="hidden md:inline">Reverse</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSlopInitialPhrase('looks flat');
                setDrawerTab('slop');
                setSlopOpen(true);
              }}
              aria-label="Open Slop Converter"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D94826] px-2.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#B9381B] sm:px-3"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Slop Converter</span>
            </button>
          </div>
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
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            usageCounts={usageCounts}
            onTrackUsage={trackUsage}
            hasTray={hasTray}
          />
        )}

        {viewMode === 'matrix' && (
          <DomainIntentMatrix
            terms={filteredTerms}
            selectedTermIds={selectedTermIds}
            onOpenTerm={handleOpenTerm}
            onToggleTray={toggleTrayTerm}
            hasTray={hasTray}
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

        {viewMode === 'references' && (
          <ReferencesView
            archetypes={archetypesData.archetypes || []}
            terms={termsData}
            searchQuery={searchQuery}
            onOpenTerm={handleOpenTerm}
            onLoadIntoTray={handleLoadArchetypeIntoTray}
            onViewOnGraph={handleViewArchetypeOnGraph}
            hasTray={hasTray}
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
            spotlightTermIds={graphSpotlight?.termIds || null}
            spotlightTitle={graphSpotlight?.title || ''}
            onClearSpotlight={() => setGraphSpotlight(null)}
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
