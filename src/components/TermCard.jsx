import React from 'react';
import { Plus, Check, ArrowUpRight } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import TermVisualDemo from './TermVisualDemo';

export default function TermCard({ term, isSelected, onOpenTerm, onToggleTray }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-[#141311]/12 bg-[#FAF8F4] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#141311]/35 hover:shadow-[0_12px_28px_-16px_rgba(20,19,17,0.32)]">
      <button
        type="button"
        onClick={() => onOpenTerm(term)}
        aria-label={`Open details for ${term.title}`}
        className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D94826]"
      >
        {/* Framed dark specimen window makes the color demos pop off the warm paper */}
        <div className="relative h-32 w-full overflow-hidden border-b border-[#141311]/12 bg-[#0E1118]">
          <div className="pointer-events-none h-full w-full scale-[0.9] transition-transform duration-300 group-hover:scale-[0.95]">
            <TermVisualDemo term={term} variant="after" />
          </div>
        </div>

        <div className="flex w-full flex-1 flex-col p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {term.categories.map((catId) => {
              const cat = CATEGORY_MAP[catId];
              return (
                <span
                  key={catId}
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: cat?.bg,
                    color: cat?.color,
                    border: `1px solid ${cat?.border}`,
                  }}
                >
                  {cat?.shortLabel}
                </span>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-start justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#141311] transition-colors group-hover:text-[#D94826]">
              {term.title}
            </h3>
            <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6E685E] opacity-0 transition-opacity group-hover:text-[#D94826] group-hover:opacity-100" />
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C5850]">
            {term.summary}
          </p>

          <div className="mt-auto pt-3">
            <span className="inline-block max-w-full truncate rounded border border-[#141311]/10 bg-[#ECE7DC] px-2 py-0.5 text-[10px] text-[#5C5850]">
              Replaces: <span className="text-[#141311]">&ldquo;{term.replaces}&rdquo;</span>
            </span>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onToggleTray(term)}
        aria-pressed={isSelected}
        aria-label={isSelected ? `Remove ${term.title} from Prompt Tray` : `Add ${term.title} to Prompt Tray`}
        title={isSelected ? 'Remove from Prompt Tray' : 'Add to Prompt Tray'}
        className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
          isSelected
            ? 'border-[#D94826] bg-[#D94826] text-white'
            : 'border-white/25 bg-[#141311]/80 text-[#FAF8F4] hover:border-white hover:bg-[#141311]'
        }`}
      >
        {isSelected ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : <Plus className="h-3.5 w-3.5" />}
      </button>
    </article>
  );
}
