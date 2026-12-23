import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Plus, Link2 } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import BeforeAfterSlider, { MOTION_DEMO_IDS } from './BeforeAfterSlider';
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
        className="animate-modal-in relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#141311]/20 bg-[#FAF8F4] text-[#141311] shadow-[0_32px_80px_-20px_rgba(20,19,17,0.55)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#141311]/12 px-6 py-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {term.categories.map((catId) => {
                const cat = CATEGORY_MAP[catId];
                return (
                  <span
                    key={catId}
                    className="rounded px-2 py-0.5 text-[10px] font-semibold"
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
                <span className="rounded border border-[#141311]/15 bg-[#ECE7DC] px-2 py-0.5 text-[10px] font-medium text-[#5C5850]">
                  Cross-domain overlap
                </span>
              )}
            </div>
            <h2 id="term-detail-modal-title" className="font-serif text-3xl font-normal tracking-tight text-[#141311]">{term.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleTray(term)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                  : 'border-[#141311]/20 bg-[#FAF8F4] text-[#141311] hover:border-[#D94826] hover:bg-[#D94826] hover:text-white'
              }`}
            >
              {isSelected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {isSelected ? 'In Prompt Tray' : 'Add to Tray'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#141311]/15 bg-[#ECE7DC] text-[#5C5850] transition-colors hover:bg-[#141311] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <BeforeAfterSlider
            demoKey={term.id}
            isMotion={MOTION_DEMO_IDS.has(term.id)}
            beforeContent={<TermVisualDemo term={term} variant="before" />}
            afterContent={<TermVisualDemo term={term} variant="after" />}
          />

          <div className="space-y-2.5">
            <p className="text-sm leading-relaxed text-[#322F2B]">{term.summary}</p>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-md border border-[#D94826]/30 bg-[#D94826]/8 px-3 py-1.5 text-xs text-[#8C2812]">
              <span className="font-semibold">Replaces:</span>
              <span>&ldquo;{term.replaces}&rdquo;</span>
            </div>
          </div>

          <div className="space-y-2.5 rounded-lg border border-[#141311]/12 bg-[#ECE7DC]/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-md border border-[#141311]/12 bg-[#FAF8F4] p-0.5">
                {SNIPPET_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setCopied(false);
                    }}
                    className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
                      activeTab === tab.id
                        ? 'bg-[#141311] text-[#FAF8F4]'
                        : 'text-[#5C5850] hover:text-[#141311]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#141311]/20 bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] transition-colors hover:border-[#141311] hover:bg-[#141311] hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Snippet'}
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-md bg-[#141311] p-3.5 font-mono text-xs leading-relaxed text-[#F5F2EB]">
              {snippet}
            </pre>
            {copyError && (
              <p role="alert" className="text-[11px] text-[#B9381B]">{copyError}</p>
            )}
          </div>

          {related.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5C5850]">
                <Link2 className="h-3.5 w-3.5" />
                Connected terms
              </div>
              <div className="flex flex-wrap gap-2">
                {related.map((rel) => {
                  const cat = CATEGORY_MAP[rel.categories[0]];
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onOpenTerm(rel)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#141311]/15 bg-[#FAF8F4] px-3 py-1 text-xs font-medium text-[#141311] transition-colors hover:border-[#141311] hover:bg-[#ECE7DC]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cat?.color }} />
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
