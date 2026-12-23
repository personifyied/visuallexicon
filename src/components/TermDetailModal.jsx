import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Plus, Link2 } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import BeforeAfterSlider from './BeforeAfterSlider';
import TermVisualDemo from './TermVisualDemo';

const SNIPPET_TABS = [
  { id: 'imageGen', label: 'Image Gen' },
  { id: 'webCss', label: 'Web / CSS' },
  { id: 'godot', label: 'Godot 4' },
];

export default function TermDetailModal({
  term,
  allTerms,
  isSelected,
  onClose,
  onToggleTray,
  onOpenTerm,
}) {
  const [activeTab, setActiveTab] = useState('imageGen');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    setCopied(false);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [term?.id, onClose]);

  if (!term) return null;

  const snippet = term.prompts?.[activeTab] || term.summary;
  const related = (term.relatedTerms || [])
    .map((id) => allTerms.find((t) => t.id === id))
    .filter(Boolean);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopyError('');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError('Clipboard unavailable — select and copy manually.');
      setTimeout(() => setCopyError(''), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Blurred Glass Backdrop */}
      <button
        type="button"
        aria-label="Close modal backdrop"
        className="absolute inset-0 bg-black/75 backdrop-blur-md cursor-default"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="term-detail-modal-title"
        className="animate-modal-in relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#131720] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {term.categories.map((catId) => {
                const cat = CATEGORY_MAP[catId];
                return (
                  <span
                    key={catId}
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: cat?.bg,
                      color: cat?.color,
                      border: `1px solid ${cat?.border}`,
                    }}
                  >
                    {cat?.label}
                  </span>
                );
              })}
              {term.categories.length > 1 && (
                <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                  Cross-domain overlap
                </span>
              )}
            </div>
            <h2 id="term-detail-modal-title" className="font-display text-xl font-bold tracking-tight text-white">{term.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleTray(term)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                isSelected
                  ? 'border-sky-300/60 bg-sky-400 text-[#0B0D11]'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              {isSelected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {isSelected ? 'In Prompt Tray' : 'Add to Tray'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Interactive Before / After Comparison Slider */}
          <BeforeAfterSlider
            beforeContent={<TermVisualDemo term={term} variant="before" />}
            afterContent={<TermVisualDemo term={term} variant="after" />}
          />

          {/* Plain-English Explanation + Replaces Badge */}
          <div className="space-y-2.5">
            <p className="text-sm leading-relaxed text-slate-200">{term.summary}</p>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
              <span className="font-semibold uppercase tracking-wider text-[10px] text-amber-300/90">
                Replaces:
              </span>
              <span>&ldquo;{term.replaces}&rdquo;</span>
            </div>
          </div>

          {/* Tabbed Copyable Prompt Snippets */}
          <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#0B0D11] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-white/10 bg-[#131720] p-0.5">
                {SNIPPET_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setCopied(false);
                    }}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                      activeTab === tab.id
                        ? 'bg-sky-400 text-[#0B0D11]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400/40 hover:bg-sky-500/15 hover:text-sky-200"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Snippet'}
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200">
              {snippet}
            </pre>
            {copyError && (
              <p role="alert" className="text-[11px] text-amber-300">{copyError}</p>
            )}
          </div>

          {/* Related Terms */}
          {related.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Link2 className="h-3.5 w-3.5" />
                Connected Graph Nodes
              </div>
              <div className="flex flex-wrap gap-2">
                {related.map((rel) => {
                  const cat = CATEGORY_MAP[rel.categories[0]];
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onOpenTerm(rel)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-sky-400/40 hover:bg-sky-500/10 hover:text-white"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: cat?.color }}
                      />
                      {rel.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
