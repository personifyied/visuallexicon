import React, { useMemo, useState } from 'react';
import { Copy, Check, Trash2, X, ChevronUp, ChevronDown, Layers, Download } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { compilePrompt } from '../utils/promptCompiler';
import { generateTrayDesignMd, downloadMarkdownFile } from '../utils/designMdExporter';

const TRAY_MODES = [
  { id: 'imageGen', label: 'Image Gen' },
  { id: 'webCss', label: 'Web / CSS' },
  { id: 'godot', label: 'Godot 4' },
];

export default function FloatingPromptTray({
  selectedTerms,
  onRemoveTerm,
  onClearAll,
  onOpenTerm,
}) {
  const [mode, setMode] = useState('imageGen');
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  const compiled = useMemo(() => compilePrompt(selectedTerms, mode), [selectedTerms, mode]);

  if (selectedTerms.length === 0) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(compiled);
      setCopyError('');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError('Clipboard blocked — select text to copy.');
      setTimeout(() => setCopyError(''), 3000);
    }
  };

  const handleDownloadDesignMd = () => {
    const md = generateTrayDesignMd(selectedTerms, 'Custom Lexicon Stack');
    downloadMarkdownFile('DESIGN.md', md);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="pointer-events-auto w-full max-w-4xl overflow-hidden rounded-xl border border-[#141311]/25 bg-[#141311] text-[#FAF8F4] shadow-[0_20px_50px_-14px_rgba(20,19,17,0.5)]">
        {expanded && (
          <div className="space-y-2.5 border-b border-white/10 bg-[#1C1A17] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-md border border-white/15 bg-[#141311] p-0.5">
                {TRAY_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      mode === m.id
                        ? 'bg-[#D94826] text-white'
                        : 'text-[#B5AEA2] hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] text-[#9E978B]">
                {selectedTerms.length} terms compiled
              </span>
            </div>
            <div className="max-h-36 overflow-y-auto whitespace-pre-wrap rounded-md border border-white/10 bg-[#141311] p-3 font-mono text-[11px] leading-relaxed text-[#F5F2EB]">
              {compiled}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 px-4 py-2.5">
          <div className="flex shrink-0 items-center gap-2 text-xs font-bold text-[#FAF8F4]">
            <Layers className="h-4 w-4 text-[#D94826]" />
            <span>Prompt Tray</span>
            <span className="rounded bg-[#D94826]/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F8A38F]">
              {selectedTerms.length}
            </span>
          </div>

          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
            {selectedTerms.map((term) => {
              const cat = CATEGORY_MAP[term.categories[0]];
              return (
                <div
                  key={term.id}
                  className="inline-flex shrink-0 items-center rounded-full border border-white/15 bg-white/5 text-[11px] font-medium text-[#F5F2EB] transition-colors hover:border-white/30"
                >
                  <button
                    type="button"
                    onClick={() => onOpenTerm(term)}
                    className="inline-flex items-center gap-1.5 rounded-l-full py-1 pl-2.5 pr-1.5 text-left hover:text-white"
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cat?.color }} />
                    {term.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveTerm(term.id)}
                    className="rounded-r-full py-1 pl-0.5 pr-2 text-[#B5AEA2] hover:text-white"
                    aria-label={`Remove ${term.title}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              title={expanded ? 'Collapse prompt preview' : 'Expand prompt preview'}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/5 text-[#F5F2EB] transition-colors hover:bg-white/15"
            >
              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleDownloadDesignMd}
              title="Download DESIGN.md v2 with YAML frontmatter"
              className="flex h-8 items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">DESIGN.md</span>
            </button>
            <button
              type="button"
              onClick={onClearAll}
              title="Clear all selected terms"
              className="flex h-8 items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#D94826] hover:text-[#F8A38F]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="flex h-8 items-center gap-1.5 rounded-md bg-[#D94826] px-3 text-xs font-bold text-white transition-colors hover:bg-[#B9381B]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : `Copy · ${TRAY_MODES.find((m) => m.id === mode)?.label}`}
            </button>
          </div>
        </div>
        {copyError && (
          <div role="alert" className="border-t border-amber-400/25 bg-amber-950/60 px-4 py-1.5 text-[11px] text-amber-200">
            {copyError}
          </div>
        )}
      </div>
    </div>
  );
}
