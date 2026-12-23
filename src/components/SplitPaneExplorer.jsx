import React, { useMemo, useState, useEffect } from 'react';
import { Copy, Check, Plus, Link2, ArrowUpDown, TrendingUp, AlertTriangle } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, INTENT_HUBS } from '../data/categories';
import { getIntentGroupForTerm } from '../utils/slopMatcher';
import BeforeAfterSlider from './BeforeAfterSlider';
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
  usageCounts = {},
  onTrackUsage,
}) {
  const [groupBy, setGroupBy] = useState('popular'); // 'popular' | 'intent' | 'domain'
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [activeId, setActiveId] = useState(null);
  const [snippetTab, setSnippetTab] = useState('imageGen');
  const [copied, setCopied] = useState(false);

  // Filter + sort list calmly
  const sortedList = useMemo(() => {
    let list = [...terms];
    if (groupBy === 'intent' && selectedGroup !== 'all') {
      list = list.filter((t) => getIntentGroupForTerm(t).id === selectedGroup);
    } else if (groupBy === 'domain' && selectedGroup !== 'all') {
      list = list.filter((t) => t.categories.includes(selectedGroup));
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
  }, [terms, groupBy, selectedGroup, sortMode, usageCounts]);

  const activeTerm = useMemo(() => {
    if (sortedList.length === 0) return null;
    return sortedList.find((t) => t.id === activeId) || sortedList[0];
  }, [sortedList, activeId]);

  useEffect(() => {
    setCopied(false);
  }, [activeTerm?.id, snippetTab]);

  // Arrow-key navigation through the calm left list
  useEffect(() => {
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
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

  return (
    <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col lg:flex-row lg:overflow-hidden">
      {/* Left Calm Navigation Rail */}
      <aside className="flex w-full shrink-0 flex-col border-b border-white/[0.08] bg-[#0E1118]/70 lg:w-[340px] lg:border-b-0 lg:border-r">
        {/* Grouping + Sort Controls */}
        <div className="space-y-2.5 border-b border-white/[0.06] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#131720] p-0.5 text-[11px]">
              {[
                { id: 'popular', label: 'Top' },
                { id: 'intent', label: 'By Intent' },
                { id: 'domain', label: 'By Domain' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setGroupBy(g.id);
                    setSelectedGroup('all');
                  }}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    groupBy === g.id
                      ? 'bg-white text-[#0B0D11]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <ArrowUpDown className="h-3 w-3 text-slate-500" />
              <select
                value={sortMode}
                onChange={(e) => onChangeSortMode(e.target.value)}
                aria-label="Sort terms"
                className="rounded-lg border border-white/[0.08] bg-[#131720] px-2 py-1 text-[11px] font-medium text-slate-300 outline-none focus:border-sky-400/50"
              >
                <option value="popular">Curated Rank</option>
                <option value="used">Most Used</option>
                <option value="overlap">Cross-Domain</option>
                <option value="az">A–Z</option>
              </select>
            </div>
          </div>

          {groupBy === 'intent' && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedGroup('all')}
                className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition ${
                  selectedGroup === 'all'
                    ? 'border-white/30 bg-white text-[#0B0D11]'
                    : 'border-white/10 bg-[#131720] text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              {INTENT_HUBS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setSelectedGroup(h.id)}
                  className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition ${
                    selectedGroup === h.id
                      ? 'border-violet-400/50 bg-violet-500/20 text-violet-200'
                      : 'border-white/10 bg-[#131720] text-slate-400 hover:text-white'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          )}

          {groupBy === 'domain' && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedGroup('all')}
                className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition ${
                  selectedGroup === 'all'
                    ? 'border-white/30 bg-white text-[#0B0D11]'
                    : 'border-white/10 bg-[#131720] text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedGroup(c.id)}
                  className="rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium transition"
                  style={
                    selectedGroup === c.id
                      ? { backgroundColor: c.bg, borderColor: c.color, color: c.color }
                      : { backgroundColor: '#131720', borderColor: 'rgba(255,255,255,0.08)', color: '#94a3b8' }
                  }
                >
                  {c.shortLabel.split(' ')[0]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Calm Scrollable Term List */}
        <div className="max-h-72 overflow-y-auto p-2 lg:max-h-none lg:flex-1">
          {sortedList.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No terms match this filter.
            </div>
          ) : (
            <div className="space-y-1">
              {sortedList.map((term, idx) => {
                const isActive = activeTerm?.id === term.id;
                const primaryCat = CATEGORY_MAP[term.categories[0]];
                const inTray = selectedTermIds.includes(term.id);
                const myViews = usageCounts[term.id] || 0;
                return (
                  <button
                    key={term.id}
                    type="button"
                    onClick={() => handleSelectTerm(term)}
                    className={`group flex w-full items-start justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                      isActive
                        ? 'border-sky-400/40 bg-[#171d2a] shadow-[inset_2px_0_0_#38BDF8]'
                        : 'border-transparent hover:border-white/[0.06] hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: primaryCat?.color }}
                        />
                        <span
                          className={`truncate text-xs font-semibold ${
                            isActive ? 'text-white' : 'text-slate-200 group-hover:text-white'
                          }`}
                        >
                          {term.title}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate pl-4 text-[10.5px] text-slate-500">
                        Replaces: &ldquo;{term.replaces}&rdquo;
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="inline-flex items-center gap-0.5 rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-400">
                        {sortMode === 'used' && myViews > 0 ? (
                          <>{myViews}×</>
                        ) : (
                          <>
                            {idx < 5 && sortMode === 'popular' && (
                              <TrendingUp className="h-2.5 w-2.5 text-sky-400" />
                            )}
                            {term.popularity || 75}
                          </>
                        )}
                      </span>
                      {inTray && (
                        <span className="text-[9.5px] font-semibold text-sky-400">In tray</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="hidden border-t border-white/[0.06] px-3.5 py-2 text-[10px] text-slate-500 lg:block">
          Tip: Use <kbd className="rounded border border-white/15 bg-white/5 px-1">↑</kbd>{' '}
          <kbd className="rounded border border-white/15 bg-white/5 px-1">↓</kbd> arrow keys to browse smoothly.
        </div>
      </aside>

      {/* Right Calm Preview Stage */}
      <section className="flex-1 overflow-y-auto px-5 py-6 pb-28 sm:px-8 lg:px-10">
        {!activeTerm ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">
            Select a term on the left to inspect its Before/After comparison.
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            {/* Title & Actions */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeTerm.categories.map((catId) => {
                    const cat = CATEGORY_MAP[catId];
                    return (
                      <span
                        key={catId}
                        className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                        style={{
                          backgroundColor: cat?.bg,
                          color: cat?.color,
                          border: `1px solid ${cat?.border}`,
                        }}
                      >
                        {cat?.label}
                      </span>
                    );
                  })}
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10.5px] font-mono text-slate-300">
                    <TrendingUp className="h-3 w-3 text-sky-400" />
                    Curated rank {activeTerm.popularity || 75}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {activeTerm.title}
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                  {activeTerm.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleTray(activeTerm)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                  selectedTermIds.includes(activeTerm.id)
                    ? 'border-sky-300/60 bg-sky-400 text-[#0B0D11]'
                    : 'border-white/15 bg-[#131720] text-white hover:border-sky-400/50 hover:bg-sky-500/15'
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

            {/* Big Interactive Before/After Slider */}
            <BeforeAfterSlider
              heightClass="h-72 sm:h-80 lg:h-[360px]"
              beforeContent={<TermVisualDemo term={activeTerm} variant="before" />}
              afterContent={<TermVisualDemo term={activeTerm} variant="after" />}
            />

            {/* Replaces Badge + Conflict Note */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Replaces:
                </span>
                <span>&ldquo;{activeTerm.replaces}&rdquo;</span>
              </div>

              {activeTerm.conflictsWith?.length > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-slate-300">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
                  <span>
                    Clashes with:{' '}
                    {activeTerm.conflictsWith
                      .map((c) => allTerms.find((t) => t.id === c.id)?.title || c.id)
                      .join(', ')}
                  </span>
                </div>
              )}
            </div>

            {/* Tabbed Copyable Prompt Snippets */}
            <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#131720] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-white/10 bg-[#0B0D11] p-0.5">
                  {SNIPPET_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSnippetTab(tab.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                        snippetTab === tab.id
                          ? 'bg-sky-400 text-[#0B0D11]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400/40 hover:bg-sky-500/15 hover:text-sky-200"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy Snippet'}
                </button>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-[#0B0D11] p-4 font-mono text-xs leading-relaxed text-slate-200">
                {activeTerm.prompts?.[snippetTab] || activeTerm.summary}
              </pre>
            </div>

            {/* Related Terms */}
            {related.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Link2 className="h-3.5 w-3.5" />
                  Related Terms
                </div>
                <div className="flex flex-wrap gap-2">
                  {related.map((rel) => {
                    const cat = CATEGORY_MAP[rel.categories[0]];
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => handleSelectTerm(rel)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-sky-400/40 hover:bg-sky-500/10 hover:text-white"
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
