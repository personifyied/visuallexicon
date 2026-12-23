import React, { useMemo, useState } from 'react';
import { Copy, Check, Trash2, X, ChevronUp, ChevronDown, Layers } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { compilePrompt } from '../utils/promptCompiler';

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

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="pointer-events-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#131720]/95 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.95)] backdrop-blur-xl">
        {/* Expanded Prompt Preview */}
        {expanded && (
          <div className="border-b border-white/[0.08] bg-[#0B0D11]/90 px-4 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-white/10 bg-[#131720] p-0.5">
                {TRAY_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                      mode === m.id
                        ? 'bg-sky-400 text-[#0B0D11]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                {selectedTerms.length} terms compiled
              </span>
            </div>
            <div className="max-h-36 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/[0.08] bg-[#131720] p-3 font-mono text-[11px] leading-relaxed text-slate-200">
              {compiled}
            </div>
          </div>
        )}

        {/* Main Bar */}
        <div className="flex flex-wrap items-center gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-white shrink-0">
            <Layers className="h-4 w-4 text-sky-400" />
            <span>Prompt Tray</span>
            <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
              {selectedTerms.length}
            </span>
          </div>

          {/* Scrollable Chips */}
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
            {selectedTerms.map((term) => {
              const cat = CATEGORY_MAP[term.categories[0]];
              return (
                <div
                  key={term.id}
                  className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-white/[0.05] text-[11px] font-medium text-slate-200 transition-colors hover:border-white/25"
                >
                  <button
                    type="button"
                    onClick={() => onOpenTerm(term)}
                    className="inline-flex items-center gap-1.5 rounded-l-full py-1 pl-2.5 pr-1.5 text-left hover:text-white"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: cat?.color }}
                    />
                    {term.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveTerm(term.id)}
                    className="rounded-r-full py-1 pl-0.5 pr-2 text-slate-400 hover:text-white"
                    aria-label={`Remove ${term.title}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              title={expanded ? 'Collapse prompt preview' : 'Expand prompt preview'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition"
            >
              {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClearAll}
              title="Clear all selected terms"
              className="flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs font-medium text-slate-300 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-sky-400 px-3 text-xs font-bold text-[#0B0D11] transition-colors hover:bg-sky-300"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Prompt'}
            </button>
          </div>
        </div>
        {copyError && (
          <div role="alert" className="border-t border-amber-400/25 bg-amber-500/10 px-4 py-1.5 text-[11px] text-amber-200">
            {copyError}
          </div>
        )}
      </div>
    </div>
  );
}
