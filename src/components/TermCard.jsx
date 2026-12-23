import React from 'react';
import { Plus, Check, ArrowUpRight } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import TermVisualDemo from './TermVisualDemo';

export default function TermCard({ term, isSelected, onOpenTerm, onToggleTray }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131720] transition-[transform,border-color,box-shadow] duration-300 ease-fluid hover:-translate-y-0.5 hover:border-white/20 hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.85)]">
      {/* Real button trigger for keyboard & screen readers */}
      <button
        type="button"
        onClick={() => onOpenTerm(term)}
        aria-label={`Open details for ${term.title}`}
        className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400"
      >
        {/* Mini Live Preview */}
        <div className="relative h-32 w-full overflow-hidden border-b border-white/[0.06] bg-[#0B0D11]">
          <div className="pointer-events-none h-full w-full scale-[0.9] transition-transform duration-500 ease-fluid group-hover:scale-[0.95]">
            <TermVisualDemo term={term} variant="after" />
          </div>
        </div>

        {/* Body */}
        <div className="flex w-full flex-1 flex-col p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {term.categories.map((catId) => {
              const cat = CATEGORY_MAP[catId];
              return (
                <span
                  key={catId}
                  className="rounded-full px-2 py-0.5 text-[10px] font-medium"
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
            <h3 className="font-display text-sm font-semibold text-white transition-colors group-hover:text-sky-200">
              {term.title}
            </h3>
            <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500 opacity-0 transition-opacity group-hover:text-sky-300 group-hover:opacity-100" />
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
            {term.summary}
          </p>

          <div className="mt-auto pt-3">
            <span className="inline-block max-w-full truncate rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-1 text-[10px] text-slate-400">
              Replaces: <span className="text-slate-300">&ldquo;{term.replaces}&rdquo;</span>
            </span>
          </div>
        </div>
      </button>

      {/* Sibling button (no nested button inside button) */}
      <button
        type="button"
        onClick={() => onToggleTray(term)}
        aria-pressed={isSelected}
        aria-label={isSelected ? `Remove ${term.title} from Prompt Tray` : `Add ${term.title} to Prompt Tray`}
        title={isSelected ? 'Remove from Prompt Tray' : 'Add to Prompt Tray'}
        className={`absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
          isSelected
            ? 'border-sky-300/60 bg-sky-400 text-[#0B0D11]'
            : 'border-white/15 bg-black/65 text-slate-200 hover:border-white/40 hover:bg-white/15'
        }`}
      >
        {isSelected ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : <Plus className="h-3.5 w-3.5" />}
      </button>
    </article>
  );
}
