import React, { useMemo, useState, useEffect } from 'react';
import {
  X,
  SlidersHorizontal,
  Copy,
  Check,
  Plus,
  Wand2,
  AlertTriangle,
  ScanSearch,
  ArrowLeft,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, SLOP_PRESETS } from '../data/categories';
import { matchSlopTerms, findTermConflicts } from '../utils/slopMatcher';
import { compilePrompt } from '../utils/promptCompiler';
import ReverseLookupPanel from './ReverseLookupPanel';
import BeforeAfterSlider, { MOTION_DEMO_IDS } from './BeforeAfterSlider';
import TermVisualDemo from './TermVisualDemo';

const OUTPUT_MODES = [
  { id: 'imageGen', label: 'Image Gen' },
  { id: 'webCss', label: 'Web / CSS' },
  { id: 'godot', label: 'Godot 4' },
];

export default function SlopConverterDrawer({
  isOpen,
  onClose,
  terms,
  initialTab = 'slop',
  initialPhrase = '',
  initialDomain = 'all',
  selectedTermIds = [],
  onToggleTray,
  onOpenTerm,
  onSendToTray,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [phrase, setPhrase] = useState(initialPhrase || 'looks flat');
  const [domain, setDomain] = useState(initialDomain || 'all');
  const [checkedIds, setCheckedIds] = useState([]);
  const [outputMode, setOutputMode] = useState('imageGen');
  const [previewTerm, setPreviewTerm] = useState(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (previewTerm) setPreviewTerm(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, previewTerm]);

  useEffect(() => {
    if (isOpen && initialTab) setActiveTab(initialTab);
    if (!isOpen) setPreviewTerm(null);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen && initialPhrase) {
      setPhrase(initialPhrase);
      setCheckedIds([]);
      setPreviewTerm(null);
    }
  }, [isOpen, initialPhrase]);

  useEffect(() => {
    if (isOpen && initialDomain && initialDomain !== 'all') {
      setDomain(initialDomain);
    }
  }, [isOpen, initialDomain]);

  const matches = useMemo(
    () => matchSlopTerms(terms, phrase, domain, 8),
    [terms, phrase, domain]
  );

  const selectedTerms = useMemo(
    () => terms.filter((t) => checkedIds.includes(t.id)),
    [terms, checkedIds]
  );

  const conflicts = useMemo(
    () => findTermConflicts(selectedTerms),
    [selectedTerms]
  );

  const upgradedPrompt = useMemo(
    () => compilePrompt(selectedTerms, outputMode, phrase),
    [selectedTerms, outputMode, phrase]
  );

  if (!isOpen) return null;

  const toggleCheck = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopy = async () => {
    if (!upgradedPrompt) return;
    try {
      await navigator.clipboard.writeText(upgradedPrompt);
      setCopyError('');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError('Clipboard unavailable — select text in the box above to copy.');
      setTimeout(() => setCopyError(''), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close drawer backdrop"
        className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Slop Converter and Reverse Lookup"
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-3xl flex-col border-l border-[#141311]/15 bg-[#F5F2EB] text-[#141311] shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141311]/12 bg-[#FAF8F4] px-5 py-3.5 sm:px-6">
          <div className="inline-flex rounded-lg border border-[#141311]/12 bg-[#ECE7DC] p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('slop');
                setPreviewTerm(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'slop'
                  ? 'bg-[#D94826] text-white'
                  : 'text-[#5C5850] hover:text-[#141311]'
              }`}
            >
              <Wand2 className="h-3.5 w-3.5" />
              Slop Converter
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('reverse');
                setPreviewTerm(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'reverse'
                  ? 'bg-[#141311] text-[#FAF8F4]'
                  : 'text-[#5C5850] hover:text-[#141311]'
              }`}
            >
              <ScanSearch className="h-3.5 w-3.5" />
              Reverse Lookup
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#141311]/15 bg-[#ECE7DC] text-[#5C5850] transition-colors hover:bg-[#141311] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Inline In-Drawer Term Preview (fixes z-index / hidden modal behind drawer bug!) */}
        <div className="flex-1 overflow-y-auto px-5 py-5 pb-10 sm:px-6">
          {previewTerm ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setPreviewTerm(null)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#141311]/15 bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] hover:bg-[#ECE7DC]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to suggestions
              </button>

              <div className="space-y-1">
                <div className="font-serif text-lg italic text-[#D94826]">
                  &ldquo;{previewTerm.replaces.replace(/\.$/, '')}&rdquo; &rarr;
                </div>
                <h3 className="font-display text-2xl font-bold text-[#141311]">
                  {previewTerm.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#4A463F]">
                  {previewTerm.summary}
                </p>
              </div>

              <BeforeAfterSlider
                demoKey={previewTerm.id}
                isMotion={MOTION_DEMO_IDS.has(previewTerm.id)}
                heightClass="h-56 sm:h-64"
                beforeContent={<TermVisualDemo term={previewTerm} variant="before" />}
                afterContent={<TermVisualDemo term={previewTerm} variant="after" />}
              />

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => toggleCheck(previewTerm.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                    checkedIds.includes(previewTerm.id)
                      ? 'bg-[#141311] text-[#FAF8F4]'
                      : 'bg-[#D94826] text-white hover:bg-[#B9381B]'
                  }`}
                >
                  {checkedIds.includes(previewTerm.id) ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Selected in Converter
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Select This Upgrade
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : activeTab === 'reverse' ? (
            <ReverseLookupPanel
              terms={terms}
              selectedTermIds={selectedTermIds}
              onToggleTray={onToggleTray}
              onOpenTerm={(t) => setPreviewTerm(t)}
            />
          ) : (
            <div className="space-y-6 pb-4">
              <div className="space-y-3">
                <label htmlFor="slop-phrase-input" className="block text-xs font-semibold text-[#322F2B]">
                  1. What vague phrase are you trying to replace?
                </label>
                <div className="relative">
                  <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D94826]" />
                  <input
                    id="slop-phrase-input"
                    type="text"
                    value={phrase}
                    onChange={(e) => setPhrase(e.target.value)}
                    placeholder='e.g., "make it better", "looks flat", "feels stiff"...'
                    className="w-full rounded-lg border border-[#141311]/18 bg-[#FAF8F4] py-3 pl-10 pr-4 text-sm text-[#141311] placeholder-[#7C766C] outline-none transition-colors focus:border-[#D94826]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SLOP_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setPhrase(preset);
                        setCheckedIds([]);
                      }}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        phrase.toLowerCase() === preset
                          ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                          : 'border-[#141311]/15 bg-[#FAF8F4] text-[#5C5850] hover:border-[#141311]/40 hover:text-[#141311]'
                      }`}
                    >
                      &ldquo;{preset}&rdquo;
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-[#322F2B]">
                  2. Target domain
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDomain('all')}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      domain === 'all'
                        ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                        : 'border-[#141311]/15 bg-[#FAF8F4] text-[#5C5850] hover:border-[#141311]/40'
                    }`}
                  >
                    All Domains
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setDomain(cat.id)}
                      className="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                      style={
                        domain === cat.id
                          ? { backgroundColor: cat.color, borderColor: cat.color, color: '#FAF8F4' }
                          : { backgroundColor: '#FAF8F4', borderColor: 'rgba(20,19,17,0.14)', color: '#4A463F' }
                      }
                    >
                      {cat.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#322F2B]">
                    3. Pick 2–4 upgrades you actually mean ({checkedIds.length} selected)
                  </label>
                  {checkedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCheckedIds([])}
                      className="text-[11px] font-medium text-[#5C5850] transition-colors hover:text-[#141311]"
                    >
                      Clear picks
                    </button>
                  )}
                </div>

                {matches.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[#141311]/20 bg-[#FAF8F4] p-6 text-center text-xs text-[#5C5850]">
                    No direct matches found. Try switching to &ldquo;All Domains&rdquo; or a preset phrase above.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {matches.map((term) => {
                      const isChecked = checkedIds.includes(term.id);
                      const primaryCat = CATEGORY_MAP[term.categories[0]];
                      const hasConflict = conflicts.some(
                        (c) => c.termA === term.title || c.termB === term.title
                      );
                      return (
                        <div
                          key={term.id}
                          className={`group relative flex flex-col rounded-lg border transition-colors ${
                            hasConflict
                              ? 'border-amber-600 bg-amber-100/75'
                              : isChecked
                              ? 'border-[#D94826] bg-[#D94826]/8'
                              : 'border-[#141311]/12 bg-[#FAF8F4] hover:border-[#141311]/35'
                          }`}
                        >
                          <button
                            type="button"
                            aria-pressed={isChecked}
                            onClick={() => toggleCheck(term.id)}
                            className="flex flex-1 flex-col rounded-lg p-3.5 pr-16 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D94826]"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                  isChecked
                                    ? 'border-[#D94826] bg-[#D94826] text-white'
                                    : 'border-[#141311]/25 bg-[#F5F2EB]'
                                }`}
                              >
                                {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                              <span className="text-xs font-bold text-[#141311]">{term.title}</span>
                            </div>
                            <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#5C5850]">
                              {term.summary}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: primaryCat?.color }} />
                              <span className="text-[10px] text-[#6E685E]">
                                {term.categories.map((c) => CATEGORY_MAP[c]?.shortLabel).join(' • ')}
                              </span>
                              {hasConflict && (
                                <span className="ml-auto inline-flex items-center gap-1 rounded bg-amber-200 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-900">
                                  <AlertTriangle className="h-2.5 w-2.5" /> Clash
                                </span>
                              )}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewTerm(term)}
                            aria-label={`Preview ${term.title}`}
                            className="absolute top-3 right-3 shrink-0 rounded border border-[#141311]/12 bg-[#ECE7DC]/70 px-1.5 py-0.5 text-[10px] font-semibold text-[#322F2B] hover:border-[#141311] hover:bg-[#141311] hover:text-white"
                          >
                            Preview
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Compact Single-Line Before + Cohesive After Footer */}
        {activeTab === 'slop' && !previewTerm && (
          <div className="space-y-2.5 border-t border-[#141311]/12 bg-[#FAF8F4] px-5 py-3.5 sm:px-6">
            {conflicts.length > 0 && (
              <div className="space-y-1.5">
                {conflicts.map((conflict) => (
                  <div
                    key={conflict.id}
                    className="flex items-start gap-2 rounded-lg border border-amber-700/30 bg-amber-100/80 px-3 py-2 text-[11px] text-amber-950"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <div>
                      <span className="font-bold">
                        Conflict Warning: {conflict.termA} ↔ {conflict.termB}
                      </span>
                      <span> — {conflict.reason}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-md border border-[#141311]/12 bg-[#ECE7DC] p-0.5">
                {OUTPUT_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setOutputMode(m.id)}
                    className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      outputMode === m.id
                        ? 'bg-[#141311] text-[#FAF8F4]'
                        : 'text-[#5C5850] hover:text-[#141311]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {selectedTerms.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSendToTray(selectedTerms)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#141311]/20 bg-[#FAF8F4] px-2.5 py-1 text-[11px] font-medium text-[#141311] transition-colors hover:bg-[#ECE7DC]"
                >
                  <Plus className="h-3 w-3" />
                  Add to Tray
                </button>
              )}
            </div>

            {/* Side-by-Side Two-Way Prompt Diff */}
            <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-[#141311]/15 sm:grid-cols-2">
              <div className="flex flex-col border-b border-[#141311]/10 bg-rose-50/90 p-3 sm:border-b-0 sm:border-r">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-rose-700">
                  <span>Before / Slop</span>
                  <span className="font-mono font-medium text-rose-600/80">vague</span>
                </div>
                <div className="max-h-24 overflow-y-auto text-xs leading-relaxed text-rose-950/80 line-through decoration-rose-500/50">
                  &ldquo;{phrase.trim() || 'make it better'}&rdquo;
                </div>
              </div>
              <div className="flex flex-col bg-[#141311] p-3">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  <span>After / Upgraded</span>
                  <span className="font-mono font-medium text-slate-400">
                    {OUTPUT_MODES.find((m) => m.id === outputMode)?.label}
                  </span>
                </div>
                <div className="max-h-24 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-[#F5F2EB]">
                  {upgradedPrompt || 'Select 2–4 upgrade cards above to rewrite your prompt.'}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!upgradedPrompt}
              onClick={handleCopy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D94826] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#B9381B] disabled:cursor-not-allowed disabled:bg-[#ECE7DC] disabled:text-[#6E685E]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied Upgraded Prompt!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy · {OUTPUT_MODES.find((m) => m.id === outputMode)?.label}
                </>
              )}
            </button>
            {copyError && (
              <p role="alert" className="text-center text-[11px] text-[#B9381B]">{copyError}</p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
