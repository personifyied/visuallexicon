import React, { useMemo } from 'react';
import { Wand2 } from 'lucide-react';
import { INTENT_HUBS } from '../data/categories';
import { getIntentGroupForTerm } from '../utils/slopMatcher';
import TermCard from './TermCard';

export default function IntentGridView({
  terms,
  selectedTermIds,
  onOpenTerm,
  onToggleTray,
  onOpenSlopWithPhrase,
}) {
  const groups = useMemo(() => {
    const map = new Map(INTENT_HUBS.map((h) => [h.id, []]));
    terms.forEach((term) => {
      const hub = getIntentGroupForTerm(term);
      map.get(hub.id)?.push(term);
    });
    return INTENT_HUBS.map((hub) => ({
      hub,
      items: map.get(hub.id) || [],
    })).filter((g) => g.items.length > 0);
  }, [terms]);

  if (terms.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center px-6 text-center">
        <p className="text-sm font-semibold text-[#141311]">No terms match this filter.</p>
        <p className="mt-1 text-xs text-[#6E685E]">Try clearing your search or switching category pills.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 pb-32 sm:px-6 lg:px-8">
      {groups.map(({ hub, items }) => (
        <section key={hub.id} className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#141311]/15 pb-3">
            <div>
              <h2 className="flex items-center gap-2.5 font-serif text-3xl text-[#141311]">
                <span>{hub.shortLabel}</span>
                <span className="rounded border border-[#141311]/15 bg-[#ECE7DC] px-2 py-0.5 font-mono text-[10.5px] text-[#5C5850]">
                  {items.length} fixes
                </span>
              </h2>
              <p className="mt-0.5 text-xs text-[#5C5850]">{hub.description}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenSlopWithPhrase(hub.label)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#141311]/20 bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] transition-colors hover:border-[#D94826] hover:bg-[#D94826] hover:text-white"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Convert phrase
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((term) => (
              <TermCard
                key={term.id}
                term={term}
                isSelected={selectedTermIds.includes(term.id)}
                onOpenTerm={onOpenTerm}
                onToggleTray={onToggleTray}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
