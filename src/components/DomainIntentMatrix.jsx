import React, { useMemo, useState } from 'react';
import { CATEGORIES, INTENT_HUBS } from '../data/categories';
import { getIntentGroupForTerm } from '../utils/slopMatcher';
import TermCard from './TermCard';

export default function DomainIntentMatrix({
  terms,
  selectedTermIds,
  onOpenTerm,
  onToggleTray,
}) {
  const [selectedCell, setSelectedCell] = useState(null); // { intentId, catId }

  const matrix = useMemo(() => {
    const map = new Map();
    INTENT_HUBS.forEach((intent) => {
      CATEGORIES.forEach((cat) => {
        const key = `${intent.id}::${cat.id}`;
        const items = terms
          .filter((t) => getIntentGroupForTerm(t).id === intent.id && t.categories.includes(cat.id))
          .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        map.set(key, items);
      });
    });
    return map;
  }, [terms]);

  const activeItems = useMemo(() => {
    if (!selectedCell) return [];
    return matrix.get(`${selectedCell.intentId}::${selectedCell.catId}`) || [];
  }, [selectedCell, matrix]);

  const activeIntent = selectedCell ? INTENT_HUBS.find((h) => h.id === selectedCell.intentId) : null;
  const activeCat = selectedCell ? CATEGORIES.find((c) => c.id === selectedCell.catId) : null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 pb-32 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-white">Domain × Intent Matrix</h2>
        <p className="text-xs text-slate-400">
          Zero overlapping lines — click any cell to inspect the exact visual fixes for that combination, sorted by popularity.
        </p>
      </div>

      {/* Fixed Predictable Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#131720]/70">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/[0.08]">
              <th className="p-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Vague Intent \ Domain
              </th>
              {CATEGORIES.map((cat) => (
                <th key={cat.id} className="p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: cat.color }}>
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cat.color }} />
                    {cat.shortLabel}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {INTENT_HUBS.map((intent) => (
              <tr key={intent.id} className="border-b border-white/[0.05] last:border-b-0">
                <td className="p-3.5 align-top">
                  <div className="text-xs font-bold text-white">{intent.shortLabel}</div>
                  <div className="mt-0.5 max-w-[180px] text-[10.5px] leading-snug text-slate-500">
                    {intent.description}
                  </div>
                </td>
                {CATEGORIES.map((cat) => {
                  const items = matrix.get(`${intent.id}::${cat.id}`) || [];
                  const isActive =
                    selectedCell?.intentId === intent.id && selectedCell?.catId === cat.id;
                  return (
                    <td key={cat.id} className="p-2 align-top">
                      <button
                        type="button"
                        disabled={items.length === 0}
                        onClick={() =>
                          setSelectedCell(isActive ? null : { intentId: intent.id, catId: cat.id })
                        }
                        className={`flex h-full min-h-[78px] w-full flex-col items-start justify-between rounded-xl border p-2.5 text-left transition ${
                          items.length === 0
                            ? 'cursor-default border-transparent bg-white/[0.01] opacity-30'
                            : isActive
                            ? 'border-sky-400 bg-sky-500/15 shadow-[0_0_20px_-8px_rgba(56,189,248,0.8)]'
                            : 'border-white/[0.06] bg-[#0B0D11]/70 hover:border-white/25 hover:bg-[#181f2d]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span
                            className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                            style={{
                              backgroundColor: items.length > 0 ? cat.bg : 'transparent',
                              color: items.length > 0 ? cat.color : '#64748b',
                            }}
                          >
                            {items.length}
                          </span>
                        </div>
                        {items.length > 0 && (
                          <div className="mt-1.5 line-clamp-2 text-[10.5px] leading-snug text-slate-300">
                            {items
                              .slice(0, 2)
                              .map((i) => i.title.split(' (')[0])
                              .join(', ')}
                            {items.length > 2 ? ` +${items.length - 2}` : ''}
                          </div>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Cell Results */}
      {selectedCell && activeItems.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
            <h3 className="text-sm font-bold text-white">
              <span style={{ color: activeCat?.color }}>{activeCat?.label}</span>
              <span className="mx-2 text-slate-500">×</span>
              <span style={{ color: activeIntent?.color }}>{activeIntent?.shortLabel}</span>
              <span className="ml-2 text-xs font-normal text-slate-400">
                ({activeItems.length} fixes, ranked by popularity)
              </span>
            </h3>
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Clear selection
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeItems.map((term) => (
              <TermCard
                key={term.id}
                term={term}
                isSelected={selectedTermIds.includes(term.id)}
                onOpenTerm={onOpenTerm}
                onToggleTray={onToggleTray}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
