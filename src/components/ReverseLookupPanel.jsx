import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  Search,
  Image as ImageIcon,
  KeyRound,
  X,
  Plus,
  Check,
  Loader2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { reverseLookupTerms } from '../utils/slopMatcher';
import BeforeAfterSlider from './BeforeAfterSlider';
import TermVisualDemo from './TermVisualDemo';

const API_KEY_STORAGE = 'lexicon-vision-api-key';

const AFFECTS_CHIPS = ['Lighting', 'Layout', 'Motion / Feel', 'Texture', 'Color', 'Edges'];
const LOOKS_LIKE_CHIPS = ['Blurry', 'Glowing', 'Frozen', 'Layered', 'Sharp/Flat', 'Bouncy', 'Grainy'];
const CONTEXT_CHIPS = ['Website', 'Mobile App', 'Game', 'Photo / Render'];

const REVERSE_EXAMPLES = [
  'blurry circles in background',
  'game freezes for a split second on hit',
  'frosted glass blurry cards',
  'bright glowing outline behind dark subject',
];

function toggleInList(list, item) {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

export default function ReverseLookupPanel({
  terms,
  selectedTermIds,
  onToggleTray,
  onOpenTerm,
}) {
  const [query, setQuery] = useState('');
  const [affects, setAffects] = useState([]);
  const [looksLike, setLooksLike] = useState([]);
  const [contexts, setContexts] = useState([]);

  // Tier 2: Optional Screenshot Paste + API Key
  const [showScreenshotPanel, setShowScreenshotPanel] = useState(false);
  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem(API_KEY_STORAGE) || '';
    } catch {
      return '';
    }
  });
  const [pastedImage, setPastedImage] = useState(null); // { dataUrl, mimeType, base64 }
  const [analyzing, setAnalyzing] = useState(false);
  const [apiError, setApiError] = useState('');
  const [aiMatchedIds, setAiMatchedIds] = useState([]);

  useEffect(() => {
    try {
      if (apiKey.trim()) localStorage.setItem(API_KEY_STORAGE, apiKey.trim());
      else localStorage.removeItem(API_KEY_STORAGE);
    } catch {
      // ignore storage errors
    }
  }, [apiKey]);

  const readImageFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setApiError('');
    setAiMatchedIds([]);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.split(',')[1] || '';
      setPastedImage({ dataUrl, mimeType: file.type, base64 });
    };
    reader.readAsDataURL(file);
  }, []);

  // Listen for Ctrl+V paste when Screenshot panel is open
  useEffect(() => {
    if (!showScreenshotPanel) return;
    const handlePaste = (e) => {
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            readImageFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [showScreenshotPanel, readImageFile]);

  const tier1Matches = useMemo(
    () => reverseLookupTerms(terms, query, { affects, looksLike, contexts }, 5),
    [terms, query, affects, looksLike, contexts]
  );

  const displayedTerms = useMemo(() => {
    if (aiMatchedIds.length > 0) {
      return aiMatchedIds
        .map((id) => terms.find((t) => t.id === id))
        .filter(Boolean);
    }
    return tier1Matches;
  }, [aiMatchedIds, terms, tier1Matches]);

  const handleAnalyzeScreenshot = async () => {
    if (!pastedImage) return;
    if (!apiKey.trim()) {
      setApiError('Paste a Gemini Vision API key first (stored only in your browser localStorage).');
      return;
    }
    setAnalyzing(true);
    setApiError('');
    setAiMatchedIds([]);

    const validIds = terms.map((t) => `${t.id} (${t.title})`).join(', ');
    const prompt = `Analyze this screenshot and identify the 3 to 5 most prominent visual, UI, lighting, typography, shader, or composition techniques shown. Return ONLY a JSON array of valid term IDs from this exact list (no prose, no markdown fences):\n${validIds}`;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          apiKey.trim()
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: pastedImage.mimeType,
                      data: pastedImage.base64,
                    },
                  },
                ],
              },
            ],
          }),
        }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `API request failed (${res.status})`);
      }

      const data = await res.json();
      const rawText =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '[]';
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      const validIdSet = new Set(terms.map((t) => t.id));
      const validMatches = Array.isArray(parsed)
        ? parsed.filter((id) => typeof id === 'string' && validIdSet.has(id)).slice(0, 5)
        : [];

      if (validMatches.length === 0) {
        setApiError('No valid Lexicon term IDs returned. Try a clearer screenshot or describe it above.');
      } else {
        setAiMatchedIds(validMatches);
      }
    } catch (err) {
      setApiError(err?.message || 'Could not analyze screenshot.');
    } finally {
      setAnalyzing(false);
    }
  };

  const hasAnyFilter =
    query.trim().length > 0 || affects.length > 0 || looksLike.length > 0 || contexts.length > 0;

  return (
    <div className="space-y-5">
      {/* Tier 1 Input */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="reverse-lookup-input" className="text-xs font-semibold text-slate-300">
            Describe what you see (Zero API, instant)
          </label>
          <button
            type="button"
            onClick={() => setShowScreenshotPanel((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              showScreenshotPanel
                ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Paste Screenshot (Add API Key)
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400" />
          <input
            id="reverse-lookup-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setAiMatchedIds([]);
            }}
            placeholder='e.g. "blurry circles in background", "game freezes on hit"...'
            className="w-full rounded-xl border border-white/12 bg-[#131720] py-3 pl-10 pr-8 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-400/60 focus:ring-2 focus:ring-sky-500/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Example symptom pills */}
        <div className="flex flex-wrap gap-1.5">
          {REVERSE_EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setQuery(ex);
                setAiMatchedIds([]);
              }}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10.5px] text-slate-400 transition hover:border-sky-400/40 hover:text-sky-200"
            >
              &ldquo;{ex}&rdquo;
            </button>
          ))}
        </div>
      </div>

      {/* Tier 2 Optional Screenshot Paste Box */}
      {showScreenshotPanel && (
        <div className="rounded-xl border border-sky-400/25 bg-[#131720] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <KeyRound className="h-3.5 w-3.5 text-sky-400" />
              Optional Vision API Key (localStorage only)
            </div>
            <button
              type="button"
              onClick={() => setShowScreenshotPanel(false)}
              className="text-slate-500 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <input
            id="vision-api-key-input"
            aria-label="Optional Gemini Vision API key"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste Gemini API key (never leaves your browser except to call Google API)"
            className="w-full rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-2 font-mono text-[11px] text-slate-200 placeholder-slate-500 outline-none focus:border-sky-400/50"
          />

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              readImageFile(e.dataTransfer?.files?.[0]);
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-[#0B0D11]/80 p-4 text-center"
          >
            {pastedImage ? (
              <div className="relative w-full">
                <img
                  src={pastedImage.dataUrl}
                  alt="Pasted screenshot preview"
                  className="max-h-40 w-full rounded-lg object-contain bg-black/40"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPastedImage(null);
                    setAiMatchedIds([]);
                    setApiError('');
                  }}
                  className="absolute top-2 right-2 rounded-full bg-black/75 p-1 text-slate-300 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <>
                <ImageIcon className="h-5 w-5 text-slate-500" />
                <p className="text-xs text-slate-300">
                  Press <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px]">Ctrl+V</kbd> to paste or drop an image here
                </p>
                <label className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/10">
                  Choose Image File
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => readImageFile(e.target.files?.[0])}
                  />
                </label>
              </>
            )}
          </div>

          {apiError && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>{apiError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={!pastedImage || analyzing}
            onClick={handleAnalyzeScreenshot}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-400 py-2 text-xs font-bold text-[#0B0D11] transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Identifying Lexicon Terms...
              </>
            ) : (
              'Identify Techniques in Screenshot'
            )}
          </button>
        </div>
      )}

      {/* 3 Quick Filter Chip Rows */}
      <div className="space-y-2.5 rounded-xl border border-white/[0.07] bg-[#131720]/60 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-16 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Affects
          </span>
          {AFFECTS_CHIPS.map((chip) => {
            const active = affects.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setAffects((prev) => toggleInList(prev, chip));
                  setAiMatchedIds([]);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                    : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-slate-200'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-16 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Looks like
          </span>
          {LOOKS_LIKE_CHIPS.map((chip) => {
            const active = looksLike.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setLooksLike((prev) => toggleInList(prev, chip));
                  setAiMatchedIds([]);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? 'border-violet-400/60 bg-violet-500/20 text-violet-200'
                    : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-slate-200'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-16 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Context
          </span>
          {CONTEXT_CHIPS.map((chip) => {
            const active = contexts.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setContexts((prev) => toggleInList(prev, chip));
                  setAiMatchedIds([]);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-slate-200'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results (Top 3-5 Cards with live Before/After Sliders) */}
      <div className="space-y-4">
        {aiMatchedIds.length > 0 && (
          <div className="flex items-center justify-between text-[11px] text-sky-300">
            <span>Screenshot matches ({displayedTerms.length})</span>
            <button
              type="button"
              onClick={() => setAiMatchedIds([])}
              className="text-slate-400 hover:text-white"
            >
              Back to text search
            </button>
          </div>
        )}

        {displayedTerms.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#131720]/40 p-6 text-center text-xs text-slate-400">
            {hasAnyFilter
              ? 'No matching terms found. Try broadening your description or toggling fewer chips.'
              : 'Describe a visual effect or tap any quick filter chip above to find the exact term.'}
          </div>
        ) : (
          displayedTerms.map((term) => {
            const isSelected = selectedTermIds.includes(term.id);
            return (
              <div
                key={term.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#131720] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      {term.categories.map((catId) => {
                        const cat = CATEGORY_MAP[catId];
                        return (
                          <span
                            key={catId}
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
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
                    <h3 className="text-sm font-bold text-white">{term.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-400">{term.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleTray(term)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                        isSelected
                          ? 'border-sky-300/60 bg-sky-400 text-[#0B0D11]'
                          : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {isSelected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {isSelected ? 'Added' : 'Tray'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTerm(term)}
                      title="Open full details"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <BeforeAfterSlider
                  heightClass="h-44"
                  beforeContent={<TermVisualDemo term={term} variant="before" />}
                  afterContent={<TermVisualDemo term={term} variant="after" />}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
