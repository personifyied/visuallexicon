import React from 'react';
import { Plus, Check, ArrowUpRight } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import TermVisualDemo from './TermVisualDemo';

export default function TermCard({ term, isSelected, onOpenTerm, onToggleTray }) {
  const primaryCat = CATEGORY_MAP[term.categories[0]];

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-lg border border-[#141311]/12 bg-[#FAF8F4] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#141311]/35 hover:shadow-[0_12px_28px_-16px_rgba(20,19,17,0.3)]"
      style={{ borderTop: `2.5px solid ${primaryCat?.color || '#141311'}` }}
    >
      <button
        type="button"
        onClick={() => onOpenTerm(term)}
        aria-label={`Open details for ${term.title}`}
        className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D94826]"
      >
        {/* Specimen Preview */}
        <div className="relative h-32 w-full overflow-hidden border-b border-[#141311]/10 bg-[#0E1118]">
          <div className="pointer-events-none h-full w-full">
            <TermVisualDemo term={term} variant="after" />
          </div>
        </div>

        {/* Hero = Replaces quote → Term title (only 2 clean layers!) */}
        <div className="flex w-full flex-1 flex-col p-4">
          <div className="font-serif text-lg italic leading-snug text-[#5C5850]">
            &ldquo;{term.replaces.replace(/\.$/, '')}&rdquo;
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141311] transition-colors group-hover:text-[#D94826]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: primaryCat?.color }}
              />
              {term.title}
            </h3>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#6E685E] opacity-0 transition-opacity group-hover:text-[#D94826] group-hover:opacity-100" />
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C5850]">
            {term.summary}
          </p>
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
