import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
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
      <div className="flex h-64 flex-col items-center justify-center text-center px-6">
        <p className="text-sm font-medium text-slate-300">No terms match this filter.</p>
        <p className="mt-1 text-xs text-slate-500">Try clearing your search or switching category pills.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 pb-32 sm:px-6 lg:px-8">
      {groups.map(({ hub, items }) => (
        <section key={hub.id} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-3">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: hub.color, boxShadow: `0 0 14px ${hub.color}` }}
              />
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>{hub.shortLabel}</span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                    {items.length} fixes
                  </span>
                </h2>
                <p className="text-xs text-slate-400">{hub.description}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenSlopWithPhrase(hub.label)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-violet-200"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-300" />
              Convert this phrase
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
