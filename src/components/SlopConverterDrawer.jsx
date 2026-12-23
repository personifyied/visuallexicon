import React, { useMemo, useState, useEffect } from 'react';
import { X, SlidersHorizontal, Copy, Check, Plus, Wand2, AlertTriangle, ScanSearch } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, SLOP_PRESETS } from '../data/categories';
import { matchSlopTerms, findTermConflicts } from '../utils/slopMatcher';
import { compilePrompt } from '../utils/promptCompiler';
import ReverseLookupPanel from './ReverseLookupPanel';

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
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && initialTab) setActiveTab(initialTab);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen && initialPhrase) {
      setPhrase(initialPhrase);
      setCheckedIds([]);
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
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close drawer backdrop"
        className="absolute inset-0 bg-black/65 backdrop-blur-sm cursor-default"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Slop Converter and Reverse Lookup"
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-3xl flex-col border-l border-white/10 bg-[#0E1118] shadow-2xl"
      >
        {/* Header with Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5 sm:px-6">
          <div className="inline-flex rounded-xl border border-white/10 bg-[#131720] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('slop')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'slop'
                  ? 'bg-sky-400 text-[#0B0D11]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wand2 className="h-3.5 w-3.5" />
              Slop Converter
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reverse')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'reverse'
                  ? 'bg-sky-400 text-[#0B0D11]'
                  : 'text-slate-400 hover:text-white'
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
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {activeTab === 'reverse' ? (
            <ReverseLookupPanel
              terms={terms}
              selectedTermIds={selectedTermIds}
              onToggleTray={onToggleTray}
              onOpenTerm={onOpenTerm}
            />
          ) : (
            <div className="space-y-6">
              {/* Step 1: Input vague phrase */}
              <div className="space-y-3">
                <label htmlFor="slop-phrase-input" className="block text-xs font-semibold text-slate-300">
                  1. What vague phrase are you trying to replace?
                </label>
                <div className="relative">
                  <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400" />
                  <input
                    id="slop-phrase-input"
                    type="text"
                    value={phrase}
                    onChange={(e) => setPhrase(e.target.value)}
                    placeholder='e.g., "make it better", "looks flat", "feels stiff"...'
                    className="w-full rounded-xl border border-white/12 bg-[#131720] py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-sky-400/60 focus:ring-2 focus:ring-sky-500/20"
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
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                        phrase.toLowerCase() === preset
                          ? 'border-violet-400/50 bg-violet-500/20 text-violet-200'
                          : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                      }`}
                    >
                      &ldquo;{preset}&rdquo;
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Domain selector */}
              <div className="space-y-2.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  2. Target domain
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDomain('all')}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      domain === 'all'
                        ? 'border-white/40 bg-white text-[#0B0D11]'
                        : 'border-white/10 bg-[#131720] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    All Domains
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setDomain(cat.id)}
                      className="rounded-full border px-3 py-1.5 text-xs font-medium transition"
                      style={
                        domain === cat.id
                          ? {
                              backgroundColor: cat.bg,
                              borderColor: cat.color,
                              color: cat.color,
                            }
                          : {
                              backgroundColor: '#131720',
                              borderColor: 'rgba(255,255,255,0.08)',
                              color: '#cbd5e1',
                            }
                      }
                    >
                      {cat.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3: Matching visual cards */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    3. Pick 2–4 upgrades you actually mean ({checkedIds.length} selected)
                  </label>
                  {checkedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCheckedIds([])}
                      className="text-[11px] text-slate-400 hover:text-white transition"
                    >
                      Clear picks
                    </button>
                  )}
                </div>

                {matches.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 bg-[#131720]/50 p-6 text-center text-xs text-slate-400">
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
                          className={`group relative flex flex-col rounded-xl border transition-colors ${
                            hasConflict
                              ? 'border-amber-400/55 bg-amber-500/10'
                              : isChecked
                              ? 'border-sky-400/60 bg-sky-500/10'
                              : 'border-white/[0.08] bg-[#131720] hover:border-white/20'
                          }`}
                        >
                          <button
                            type="button"
                            aria-pressed={isChecked}
                            onClick={() => toggleCheck(term.id)}
                            className="flex flex-1 flex-col rounded-xl p-3.5 pr-16 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                  isChecked
                                    ? 'border-sky-400 bg-sky-400 text-[#0B0D11]'
                                    : 'border-white/20 bg-black/40'
                                }`}
                              >
                                {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                              <span className="text-xs font-bold text-white">{term.title}</span>
                            </div>
                            <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                              {term.summary}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: primaryCat?.color }}
                              />
                              <span className="text-[10px] text-slate-500">
                                {term.categories.map((c) => CATEGORY_MAP[c]?.shortLabel).join(' • ')}
                              </span>
                              {hasConflict && (
                                <span className="ml-auto inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-200">
                                  <AlertTriangle className="h-2.5 w-2.5" /> Clash
                                </span>
                              )}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenTerm(term)}
                            aria-label={`Preview ${term.title}`}
                            className="absolute top-3 right-3 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-400 hover:bg-white/10 hover:text-sky-300"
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

        {/* Sticky Two-Way Prompt Diff Footer (Slop Converter Tab only) */}
        {activeTab === 'slop' && (
          <div className="border-t border-white/[0.08] bg-[#131720] px-5 py-4 sm:px-6 space-y-3">
            {/* Conflict Warning Chips */}
            {conflicts.length > 0 && (
              <div className="space-y-1.5">
                {conflicts.map((conflict) => (
                  <div
                    key={conflict.id}
                    className="flex items-start gap-2 rounded-xl border border-amber-400/35 bg-amber-500/12 px-3 py-2 text-[11px] text-amber-100"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <div>
                      <span className="font-bold text-amber-200">
                        Conflict Warning: {conflict.termA} ↔ {conflict.termB}
                      </span>
                      <span className="text-amber-100/85"> — {conflict.reason}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-white/10 bg-[#0B0D11] p-0.5">
                {OUTPUT_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setOutputMode(m.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                      outputMode === m.id
                        ? 'bg-sky-400 text-[#0B0D11]'
                        : 'text-slate-400 hover:text-white'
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
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-white/25 hover:text-white transition"
                >
                  <Plus className="h-3 w-3" />
                  Add to Tray
                </button>
              )}
            </div>

            {/* Side-by-Side Prompt Diff */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
              {/* Left: Before / Slop */}
              <div className="sm:col-span-2 flex flex-col rounded-xl border border-rose-400/20 bg-rose-950/20 p-3">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-rose-300/80">
                  <span>Before / Slop</span>
                  <span className="font-mono text-rose-300/60">vague</span>
                </div>
                <div className="flex-1 text-xs leading-relaxed text-rose-100/75 line-through decoration-rose-400/50">
                  &ldquo;{phrase.trim() || 'make it better'}&rdquo;
                </div>
              </div>

              {/* Right: After / Upgraded */}
              <div className="sm:col-span-3 flex flex-col rounded-xl border border-emerald-400/25 bg-[#0B0D11] p-3">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  <span>After / Upgraded</span>
                  <span className="font-mono text-emerald-300/70">
                    {OUTPUT_MODES.find((m) => m.id === outputMode)?.label}
                  </span>
                </div>
                <div className="max-h-28 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-100">
                  {upgradedPrompt || 'Check 2–4 upgrade cards above to generate the rewritten prompt.'}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!upgradedPrompt}
              onClick={handleCopy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-400 py-2.5 text-xs font-bold text-[#0B0D11] transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied Upgraded Prompt!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Upgraded Prompt
                </>
              )}
            </button>
            {copyError && (
              <p role="alert" className="text-center text-[11px] text-amber-300">{copyError}</p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
