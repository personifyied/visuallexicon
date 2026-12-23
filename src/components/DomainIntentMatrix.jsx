import React, { useMemo, useState } from 'react';
import { CATEGORIES, INTENT_HUBS } from '../data/categories';
import { getIntentGroupForTerm } from '../utils/slopMatcher';
import TermCard from './TermCard';

export default function DomainIntentMatrix({
  terms,
  selectedTermIds,
  onOpenTerm,
  onToggleTray,
  hasTray = false,
}) {
  const [selectedCell, setSelectedCell] = useState(null);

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

  const handleSelectCell = (intentId, catId) => {
    const isSame = selectedCell?.intentId === intentId && selectedCell?.catId === catId;
    if (isSame) {
      setSelectedCell(null);
      return;
    }
    setSelectedCell({ intentId, catId });
    setTimeout(() => {
      document.getElementById('matrix-results-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const activeIntent = selectedCell ? INTENT_HUBS.find((h) => h.id === selectedCell.intentId) : null;
  const activeCat = selectedCell ? CATEGORIES.find((c) => c.id === selectedCell.catId) : null;

  return (
    <div className={`mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 ${hasTray ? 'pb-36' : 'pb-16'}`}>
      <div className="space-y-1 border-b border-[#141311]/12 pb-4">
        <h2 className="font-serif text-3xl text-[#141311]">Domain × Intent Matrix</h2>
        <p className="text-xs text-[#5C5850]">
          Click any cell to jump straight to the exact visual fixes for that combination.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#141311]/15 bg-[#FAF8F4]">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#141311]/12 bg-[#ECE7DC]/70">
              <th className="p-3.5 text-xs font-semibold text-[#5C5850]">
                Intent \ Domain
              </th>
              {CATEGORIES.map((cat) => (
                <th key={cat.id} className="p-3.5">
                  <div className="text-xs font-bold" style={{ color: cat.color }}>
                    {cat.shortLabel}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {INTENT_HUBS.map((intent) => (
              <tr key={intent.id} className="border-b border-[#141311]/10 last:border-b-0">
                <td className="p-3.5 align-top">
                  <div className="text-xs font-bold text-[#141311]">{intent.shortLabel}</div>
                  <div className="mt-0.5 max-w-[180px] text-[10.5px] leading-snug text-[#6E685E]">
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
                        onClick={() => handleSelectCell(intent.id, cat.id)}
                        className={`flex h-full min-h-[78px] w-full flex-col items-start justify-between rounded-lg border p-2.5 text-left transition-colors ${
                          items.length === 0
                            ? 'cursor-default border-transparent bg-[#ECE7DC]/35 opacity-40'
                            : isActive
                            ? 'border-[#D94826] bg-[#D94826]/10'
                            : 'border-[#141311]/12 bg-[#F5F2EB] hover:border-[#141311]/45 hover:bg-[#ECE7DC]'
                        }`}
                      >
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                          style={{
                            backgroundColor: items.length > 0 ? cat.bg : 'transparent',
                            color: items.length > 0 ? cat.color : '#6E685E',
                          }}
                        >
                          {items.length}
                        </span>
                        {items.length > 0 && (
                          <div className="mt-1.5 line-clamp-2 text-[10.5px] leading-snug text-[#322F2B]">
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

      {selectedCell && activeItems.length > 0 && (
        <div id="matrix-results-section" className="scroll-mt-24 space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-[#141311]/12 pb-2">
            <h3 className="text-sm font-bold text-[#141311]">
              <span style={{ color: activeCat?.color }}>{activeCat?.label}</span>
              <span className="mx-2 text-[#6E685E]">×</span>
              <span style={{ color: activeIntent?.color }}>{activeIntent?.shortLabel}</span>
              <span className="ml-2 text-xs font-normal text-[#5C5850]">
                ({activeItems.length} fixes)
              </span>
            </h3>
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="text-xs font-medium text-[#5C5850] hover:text-[#141311]"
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
