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
      <div className="sticky top-[104px] z-20 mb-8 flex flex-wrap items-center gap-1 rounded-lg border border-[#141311]/12 bg-[#FAF8F4]/95 p-2 backdrop-blur-md sm:top-[64px]">
        {ALPHABET.map((letter) => {
          const hasItems = grouped.has(letter);
          const isActive = activeLetter === letter;
          return (
            <button
              key={letter}
              type="button"
              disabled={!hasItems}
              onClick={() => jumpToLetter(letter)}
              className={`h-7 min-w-[28px] rounded px-2 text-xs font-semibold transition-colors ${
                !hasItems
                  ? 'cursor-not-allowed text-[#141311]/25'
                  : isActive
                  ? 'bg-[#D94826] text-white'
                  : 'text-[#322F2B] hover:bg-[#ECE7DC] hover:text-[#141311]'
              }`}
            >
              {letter}
            </button>
          );
        })}
        <span className="ml-auto hidden pr-2 font-mono text-[11px] text-[#6E685E] md:inline">
          {terms.length} terms A–Z
        </span>
      </div>

      {terms.length === 0 ? (
        <div className="flex h-56 flex-col items-center justify-center text-center">
          <p className="text-sm font-medium text-[#5C5850]">No terms match this filter.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {Array.from(grouped.entries()).map(([letter, items]) => (
            <section key={letter} id={`az-section-${letter}`} className="scroll-mt-36 space-y-4">
              <div className="flex items-baseline gap-3 border-b border-[#141311]/15 pb-1.5">
                <span className="font-serif text-4xl text-[#D94826]">{letter}</span>
                <span className="font-mono text-xs text-[#6E685E]">{items.length}</span>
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
