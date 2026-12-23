import React, { useMemo, useState } from 'react';
import TermCard from './TermCard';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function AZIndexView({ terms, selectedTermIds, onOpenTerm, onToggleTray }) {
  const [activeLetter, setActiveLetter] = useState(null);

  const grouped = useMemo(() => {
    const sorted = [...terms].sort((a, b) => a.title.localeCompare(b.title));
    const map = new Map();
    sorted.forEach((term) => {
      const first = term.title.charAt(0).toUpperCase();
      if (!map.has(first)) map.set(first, []);
      map.get(first).push(term);
    });
    return map;
  }, [terms]);

  const jumpToLetter = (letter) => {
    if (!grouped.has(letter)) return;
    setActiveLetter(letter);
    const el = document.getElementById(`az-section-${letter}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-32 sm:px-6 lg:px-8">
      {/* Quick-jump letter pills */}
      <div className="sticky top-[104px] z-20 mb-8 flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#131720]/90 p-2.5 backdrop-blur-xl sm:top-[64px]">
        {ALPHABET.map((letter) => {
          const hasItems = grouped.has(letter);
          const isActive = activeLetter === letter;
          return (
            <button
              key={letter}
              type="button"
              disabled={!hasItems}
              onClick={() => jumpToLetter(letter)}
              className={`h-7 min-w-[28px] rounded-lg px-2 text-xs font-semibold transition ${
                !hasItems
                  ? 'cursor-not-allowed text-slate-600/60'
                  : isActive
                  ? 'bg-sky-400 text-[#0B0D11] shadow-[0_0_12px_rgba(56,189,248,0.5)]'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {letter}
            </button>
          );
        })}
        <span className="ml-auto hidden pr-2 text-[11px] font-mono text-slate-500 md:inline">
          {terms.length} terms A–Z
        </span>
      </div>

      {terms.length === 0 ? (
        <div className="flex h-56 flex-col items-center justify-center text-center">
          <p className="text-sm font-medium text-slate-300">No terms match this filter.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {Array.from(grouped.entries()).map(([letter, items]) => (
            <section key={letter} id={`az-section-${letter}`} className="scroll-mt-36 space-y-4">
              <div className="flex items-baseline gap-3 border-b border-white/[0.08] pb-2">
                <span className="text-2xl font-black tracking-tight text-sky-400">{letter}</span>
                <span className="text-xs font-mono text-slate-500">{items.length}</span>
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
      )}
    </div>
  );
}
