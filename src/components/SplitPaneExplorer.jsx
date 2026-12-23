import React, { useMemo, useState, useEffect } from 'react';
import { Copy, Check, Plus, Link2, ArrowUpDown, AlertTriangle, ArrowLeft } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, INTENT_HUBS } from '../data/categories';
import { getIntentGroupForTerm } from '../utils/slopMatcher';
import BeforeAfterSlider, { MOTION_DEMO_IDS } from './BeforeAfterSlider';
import TermVisualDemo from './TermVisualDemo';

const SNIPPET_TABS = [
  { id: 'imageGen', label: 'Image Gen' },
  { id: 'webCss', label: 'Web / CSS' },
  { id: 'godot', label: 'Godot 4' },
];

export default function SplitPaneExplorer({
  terms,
  allTerms,
  selectedTermIds,
  onToggleTray,
  sortMode,
  onChangeSortMode,
  activeCategory,
  onSelectCategory,
  usageCounts = {},
  onTrackUsage,
  hasTray = false,
}) {
  const [groupBy, setGroupBy] = useState('all'); // 'all' | 'intent' | 'domain'
  const [selectedIntent, setSelectedIntent] = useState('all');
  const [activeId, setActiveId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [snippetTab, setSnippetTab] = useState('imageGen');
  const [copied, setCopied] = useState(false);

  const sortedList = useMemo(() => {
    let list = [...terms];
    if (groupBy === 'intent' && selectedIntent !== 'all') {
      list = list.filter((t) => getIntentGroupForTerm(t).id === selectedIntent);
    }

    if (sortMode === 'popular') {
      list.sort((a, b) => (b.popularity || 0) - (a.popularity || 0) || a.title.localeCompare(b.title));
    } else if (sortMode === 'used') {
      list.sort(
        (a, b) =>
          (usageCounts[b.id] || 0) - (usageCounts[a.id] || 0) ||
          (b.popularity || 0) - (a.popularity || 0)
      );
    } else if (sortMode === 'overlap') {
      list.sort(
        (a, b) =>
          b.categories.length - a.categories.length ||
          (b.popularity || 0) - (a.popularity || 0)
      );
    } else {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [terms, groupBy, selectedIntent, sortMode, usageCounts]);

  const activeTerm = useMemo(() => {
    if (sortedList.length === 0) return null;
    return sortedList.find((t) => t.id === activeId) || sortedList[0];
  }, [sortedList, activeId]);

  useEffect(() => {
    setCopied(false);
  }, [activeTerm?.id, snippetTab]);

  useEffect(() => {
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (sortedList.length === 0) return;
      const idx = sortedList.findIndex((t) => t.id === activeTerm?.id);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = sortedList[(idx + 1) % sortedList.length];
        setActiveId(next.id);
        onTrackUsage?.(next.id);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = sortedList[(idx - 1 + sortedList.length) % sortedList.length];
        setActiveId(prev.id);
        onTrackUsage?.(prev.id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [sortedList, activeTerm?.id, onTrackUsage]);

  const handleSelectTerm = (term) => {
    setActiveId(term.id);
    setMobileDetailOpen(true);
    onTrackUsage?.(term.id);
  };

  const handleCopy = async () => {
    if (!activeTerm) return;
    const text = activeTerm.prompts?.[snippetTab] || activeTerm.summary;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const related = activeTerm
    ? (activeTerm.relatedTerms || [])
        .map((id) => allTerms.find((t) => t.id === id))
        .filter(Boolean)
    : [];

  const isMotion = activeTerm ? MOTION_DEMO_IDS.has(activeTerm.id) : false;

  return (
    <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col lg:flex-row lg:overflow-hidden">
      {/* Left Index Rail (hidden on mobile when inspecting detail) */}
      <aside
        className={`${
          mobileDetailOpen ? 'hidden lg:flex' : 'flex'
        } h-full w-full shrink-0 flex-col border-b border-[#141311]/12 bg-[#FAF8F4] lg:w-[340px] lg:border-b-0 lg:border-r`}
      >
        <div className="space-y-2.5 border-b border-[#141311]/10 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex shrink-0 rounded-lg border border-[#141311]/12 bg-[#ECE7DC] p-0.5 text-[11px]">
              {[
                { id: 'all', label: 'All' },
                { id: 'domain', label: 'Domain' },
                { id: 'intent', label: 'Intent' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setGroupBy(g.id);
                    if (g.id === 'all') {
                      onSelectCategory('all');
                      setSelectedIntent('all');
                    }
                  }}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    groupBy === g.id
                      ? 'bg-[#141311] text-[#FAF8F4]'
                      : 'text-[#5C5850] hover:text-[#141311]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <ArrowUpDown className="h-3 w-3 text-[#6E685E]" />
              <select
                value={sortMode}
                onChange={(e) => onChangeSortMode(e.target.value)}
                aria-label="Sort terms"
                className="whitespace-nowrap rounded-lg border border-[#141311]/15 bg-[#FAF8F4] px-2 py-1 text-[11px] font-medium text-[#141311] outline-none focus:border-[#D94826]"
              >
                <option value="popular">Top</option>
                <option value="used">Most Used</option>
                <option value="overlap">Overlap</option>
                <option value="az">A–Z</option>
              </select>
            </div>
          </div>

          {groupBy === 'domain' && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                  activeCategory === 'all'
                    ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                    : 'border-[#141311]/15 bg-[#FAF8F4] text-[#5C5850] hover:text-[#141311]'
                }`}
              >
                All
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCategory(c.id)}
                  className="rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition-colors"
                  style={
                    activeCategory === c.id
                      ? { backgroundColor: c.color, borderColor: c.color, color: '#FAF8F4' }
                      : { backgroundColor: '#FAF8F4', borderColor: 'rgba(20,19,17,0.14)', color: '#5C5850' }
                  }
                >
                  {c.shortLabel.split(' ')[0]}
                </button>
              ))}
            </div>
          )}

          {groupBy === 'intent' && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedIntent('all')}
                className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                  selectedIntent === 'all'
                    ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                    : 'border-[#141311]/15 bg-[#FAF8F4] text-[#5C5850] hover:text-[#141311]'
                }`}
              >
                All
              </button>
              {INTENT_HUBS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setSelectedIntent(h.id)}
                  className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                    selectedIntent === h.id
                      ? 'border-[#D94826] bg-[#D94826] text-white'
                      : 'border-[#141311]/15 bg-[#FAF8F4] text-[#5C5850] hover:text-[#141311]'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={`flex-1 overflow-y-auto p-2 ${hasTray ? 'pb-28' : 'pb-4'}`}>
          {sortedList.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#6E685E]">
              No terms match this filter.
            </div>
          ) : (
            <div className="space-y-0.5">
              {sortedList.map((term) => {
                const isActive = activeTerm?.id === term.id;
                const primaryCat = CATEGORY_MAP[term.categories[0]];
                const inTray = selectedTermIds.includes(term.id);
                return (
                  <button
                    key={term.id}
                    type="button"
                    onClick={() => handleSelectTerm(term)}
                    className={`group flex w-full items-start justify-between gap-2 rounded-md border px-3 py-2.5 text-left transition-colors ${
                      isActive
                        ? 'border-[#141311]/18 bg-[#ECE7DC] shadow-[inset_3px_0_0_#D94826]'
                        : 'border-transparent hover:bg-[#F5F2EB]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: primaryCat?.color }}
                        />
                        <span
                          className={`truncate text-xs font-semibold ${
                            isActive ? 'text-[#141311]' : 'text-[#322F2B] group-hover:text-[#141311]'
                          }`}
                        >
                          {term.title}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate pl-3.5 font-serif text-[13px] italic text-[#6E685E]">
                        &ldquo;{term.replaces.replace(/\.$/, '')}&rdquo;
                      </div>
                    </div>
                    {inTray && (
                      <span className="shrink-0 self-center text-[9.5px] font-bold text-[#D94826]">
                        In tray
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="hidden border-t border-[#141311]/10 px-3.5 py-2 text-[10px] text-[#6E685E] lg:block">
          Use <kbd className="rounded border border-[#141311]/20 bg-[#ECE7DC] px-1 font-mono">↑</kbd>{' '}
          <kbd className="rounded border border-[#141311]/20 bg-[#ECE7DC] px-1 font-mono">↓</kbd> to step through terms.
        </div>
      </aside>

      {/* Right Specimen Stage (separate screen on mobile!) */}
      <section
        className={`${
          mobileDetailOpen ? 'block' : 'hidden lg:block'
        } flex-1 overflow-y-auto px-5 py-6 sm:px-8 lg:px-12 ${hasTray ? 'pb-36' : 'pb-16'}`}
      >
        {/* Mobile Back Button */}
        <button
          type="button"
          onClick={() => setMobileDetailOpen(false)}
          className="mb-4 inline-flex items-center gap-1.5 rounded-md border border-[#141311]/15 bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] lg:hidden"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to terms
        </button>

        {!activeTerm ? (
          <div className="flex h-64 items-center justify-center text-sm text-[#5C5850]">
            Select a term on the left to inspect its Before/After comparison.
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            {/* Hero = Replaces quote → Term Name */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#141311]/12 pb-5">
              <div className="space-y-1.5">
                <div className="font-serif text-xl italic text-[#D94826] sm:text-2xl">
                  &ldquo;{activeTerm.replaces.replace(/\.$/, '')}&rdquo; &rarr;
                </div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#141311] sm:text-4xl">
                  {activeTerm.title}
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-[#4A463F]">
                  {activeTerm.summary}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-[#5C5850]">
                  {activeTerm.categories.map((catId) => {
                    const cat = CATEGORY_MAP[catId];
                    return (
                      <span key={catId} className="inline-flex items-center gap-1">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: cat?.color }}
                        />
                        {cat?.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleTray(activeTerm)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-bold transition-colors ${
                  selectedTermIds.includes(activeTerm.id)
                    ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                    : 'border-[#141311]/25 bg-[#FAF8F4] text-[#141311] hover:border-[#D94826] hover:bg-[#D94826] hover:text-white'
                }`}
              >
                {selectedTermIds.includes(activeTerm.id) ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> In Prompt Tray
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" /> Add to Tray
                  </>
                )}
              </button>
            </div>

            {/* Interactive Comparison (Slider for static / Side-by-Side Replay for motion!) */}
            <div className="rounded-xl border border-[#141311]/12 bg-[#FAF8F4] p-2 shadow-[0_12px_30px_-18px_rgba(20,19,17,0.3)]">
              <BeforeAfterSlider
                demoKey={activeTerm.id}
                isMotion={isMotion}
                heightClass={isMotion ? 'h-56 sm:h-64' : 'h-64 sm:h-72 lg:h-[330px]'}
                beforeContent={<TermVisualDemo term={activeTerm} variant="before" />}
                afterContent={<TermVisualDemo term={activeTerm} variant="after" />}
              />
            </div>

            {activeTerm.conflictsWith?.length > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-700/25 bg-amber-100/70 px-3 py-1.5 text-[11px] text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                <span>
                  Clashes with:{' '}
                  {activeTerm.conflictsWith
                    .map((c) => allTerms.find((t) => t.id === c.id)?.title || c.id)
                    .join(', ')}
                </span>
              </div>
            )}

            {/* Tabbed Copyable Prompt Snippets */}
            <div className="space-y-3 rounded-xl border border-[#141311]/12 bg-[#FAF8F4] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-[#141311]/12 bg-[#ECE7DC] p-0.5">
                  {SNIPPET_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSnippetTab(tab.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        snippetTab === tab.id
                          ? 'bg-[#141311] text-[#FAF8F4]'
                          : 'text-[#5C5850] hover:text-[#141311]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#141311]/20 bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] transition-colors hover:border-[#141311] hover:bg-[#ECE7DC]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy Snippet'}
                </button>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-[#141311] p-4 font-mono text-xs leading-relaxed text-[#F5F2EB]">
                {activeTerm.prompts?.[snippetTab] || activeTerm.summary}
              </pre>
            </div>

            {related.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5C5850]">
                  <Link2 className="h-3.5 w-3.5" />
                  Related terms
                </div>
                <div className="flex flex-wrap gap-2">
                  {related.map((rel) => {
                    const cat = CATEGORY_MAP[rel.categories[0]];
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => handleSelectTerm(rel)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#141311]/15 bg-[#FAF8F4] px-3 py-1 text-xs font-medium text-[#141311] transition-colors hover:border-[#141311] hover:bg-[#ECE7DC]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: cat?.color }}
                        />
                        {rel.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
