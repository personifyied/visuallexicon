import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  Search,
  Image as ImageIcon,
  X,
  Plus,
  Check,
  Copy,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { reverseLookupTerms } from '../utils/slopMatcher';
import BeforeAfterSlider from './BeforeAfterSlider';
import TermVisualDemo from './TermVisualDemo';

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

function buildReverseLookupPrompt(terms, { includeAnnotatedImage, userNote }) {
  const byCategory = CATEGORIES.map((cat) => {
    const names = terms
      .filter((t) => t.categories.includes(cat.id))
      .map((t) => t.title);
    if (names.length === 0) return null;
    return `- ${cat.label}: ${names.join(', ')}`;
  }).filter(Boolean);

  const noteLine = userNote.trim()
    ? `\nWhat I noticed / want to identify: "${userNote.trim()}"\n`
    : '';

  const textSection = [
    'Analyze the attached image/screenshot and identify the 3 to 6 most prominent visual, UI, layout, typography, lighting, motion, or shader techniques shown.',
    noteLine ? noteLine.trim() : null,
    'Map each technique to the closest exact term from this Visual Lexicon list:',
    byCategory.join('\n'),
    '',
    'For each matched term, reply with:',
    '1. Exact Lexicon Term Name',
    '2. Where it appears in the image (short, specific spot)',
    '3. Why it works / how to prompt an AI to recreate it (1 line)',
  ]
    .filter((line) => line !== null)
    .join('\n');

  if (!includeAnnotatedImage) return textSection;

  const imageGenSection = [
    '',
    '---',
    'ANNOTATED REFERENCE IMAGE (if your platform supports image generation):',
    'Generate an annotated copy of my attached image in the style of a Visual Reference Library diagram:',
    '- Keep the original image intact and clearly visible (do not replace or heavily restyle it).',
    '- Draw crisp, thin callout leader lines with small dot anchors pointing directly to each identified visual element or region.',
    '- Place clean, high-contrast rectangular label tags (rounded corners, subtle border, legible sans-serif text) containing ONLY the exact Lexicon term name (and an optional 2–3 word descriptor underneath).',
    '- Arrange labels around the margins or open space so they never cover key focal details or overlap each other.',
    '- Match every label in the image to the list you wrote above.',
  ].join('\n');

  return `${textSection}\n${imageGenSection}`;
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

  // Zero-API Prompt Builder for Screenshot Reverse Lookup
  const [showScreenshotPanel, setShowScreenshotPanel] = useState(false);
  const [pastedImage, setPastedImage] = useState(null); // { dataUrl }
  const [includeAnnotatedImage, setIncludeAnnotatedImage] = useState(true);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const readImageFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPastedImage({ dataUrl });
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

  const displayedTerms = useMemo(
    () => reverseLookupTerms(terms, query, { affects, looksLike, contexts }, 5),
    [terms, query, affects, looksLike, contexts]
  );

  const generatedPrompt = useMemo(
    () =>
      buildReverseLookupPrompt(terms, {
        includeAnnotatedImage,
        userNote: query,
      }),
    [terms, includeAnnotatedImage, query]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = generatedPrompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    }
  };

  const hasAnyFilter =
    query.trim().length > 0 || affects.length > 0 || looksLike.length > 0 || contexts.length > 0;

  return (
    <div className="space-y-5">
      {/* Tier 1 Input */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="reverse-lookup-input" className="text-xs font-semibold text-[#322F2B]">
            Describe what you see (Zero API, instant)
          </label>
          <button
            type="button"
            onClick={() => setShowScreenshotPanel((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              showScreenshotPanel
                ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                : 'border-[#141311]/15 bg-[#FAF8F4] text-[#322F2B] hover:border-[#141311]'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Screenshot Prompt (No API Key)
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D94826]" />
          <input
            id="reverse-lookup-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='e.g. "blurry circles in background", "game freezes on hit"...'
            className="w-full rounded-lg border border-[#141311]/18 bg-[#FAF8F4] py-3 pl-10 pr-8 text-sm text-[#141311] placeholder-[#7C766C] outline-none transition-colors focus:border-[#D94826]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear description"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E685E] hover:text-[#141311]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {REVERSE_EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setQuery(ex)}
              className="rounded-full border border-[#141311]/15 bg-[#FAF8F4] px-2.5 py-1 text-[10.5px] text-[#5C5850] transition-colors hover:border-[#141311] hover:text-[#141311]"
            >
              &ldquo;{ex}&rdquo;
            </button>
          ))}
        </div>
      </div>

      {/* Zero-API Screenshot Prompt Builder */}
      {showScreenshotPanel && (
        <div className="space-y-3 rounded-xl border border-[#141311]/18 bg-[#FAF8F4] p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#141311]">
                <Sparkles className="h-3.5 w-3.5 text-[#D94826]" />
                Use your own AI platform — no API key needed
              </div>
              <p className="mt-0.5 text-[11px] text-[#5C5850]">
                Copy this prompt and paste it with your screenshot into ChatGPT, Gemini, Claude, etc.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowScreenshotPanel(false)}
              aria-label="Close screenshot prompt builder"
              className="rounded p-0.5 text-[#6E685E] hover:bg-[#ECE7DC] hover:text-[#141311]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Optional local screenshot preview */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              readImageFile(e.dataTransfer?.files?.[0]);
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#141311]/20 bg-[#F5F2EB] p-3 text-center"
          >
            {pastedImage ? (
              <div className="relative w-full">
                <img
                  src={pastedImage.dataUrl}
                  alt="Local screenshot preview"
                  className="max-h-40 w-full rounded-md bg-[#ECE7DC] object-contain"
                />
                <button
                  type="button"
                  onClick={() => setPastedImage(null)}
                  aria-label="Remove screenshot preview"
                  className="absolute right-2 top-2 rounded-full bg-[#141311]/80 p-1 text-white hover:bg-[#141311]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#5C5850]">
                <ImageIcon className="h-4 w-4 text-[#6E685E]" />
                <span>
                  Optional preview: press{' '}
                  <kbd className="rounded border border-[#141311]/15 bg-[#FAF8F4] px-1.5 py-0.5 font-mono text-[10px] text-[#141311]">
                    Ctrl+V
                  </kbd>{' '}
                  or drop an image (stays local)
                </span>
                <label className="cursor-pointer rounded-md border border-[#141311]/15 bg-[#FAF8F4] px-2 py-0.5 font-medium text-[#141311] hover:border-[#141311]">
                  Browse
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => readImageFile(e.target.files?.[0])}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Toggle for annotated image generation */}
          <button
            type="button"
            role="switch"
            aria-checked={includeAnnotatedImage}
            onClick={() => setIncludeAnnotatedImage((v) => !v)}
            className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
              includeAnnotatedImage
                ? 'border-[#D94826]/40 bg-[#D94826]/[0.06]'
                : 'border-[#141311]/15 bg-[#F5F2EB] hover:border-[#141311]/30'
            }`}
          >
            <div>
              <div className="text-[11.5px] font-semibold text-[#141311]">
                Include annotated image generation prompt
              </div>
              <div className="text-[10.5px] text-[#5C5850]">
                For AIs with image gen — labels parts of your picture with Lexicon callouts like the Visual Reference Library.
              </div>
            </div>
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                includeAnnotatedImage ? 'bg-[#D94826]' : 'bg-[#141311]/20'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                  includeAnnotatedImage ? 'translate-x-[18px]' : 'translate-x-[3px]'
                }`}
              />
            </span>
          </button>

          {/* Prompt preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-wide text-[#5C5850]">
                Ready-to-paste prompt
              </span>
              <span className="text-[10px] text-[#6E685E]">
                Includes {terms.length} Lexicon terms
              </span>
            </div>
            <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#141311]/12 bg-[#F5F2EB] p-3 font-mono text-[10.5px] leading-relaxed text-[#322F2B]">
              {generatedPrompt}
            </pre>
          </div>

          <button
            type="button"
            onClick={handleCopyPrompt}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D94826] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#B9381B]"
          >
            {copiedPrompt ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied! Paste into your AI with your screenshot
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {includeAnnotatedImage
                  ? 'Copy Analysis + Annotated Image Prompt'
                  : 'Copy Analysis Prompt'}
              </>
            )}
          </button>
        </div>
      )}

      {/* 3 Quick Filter Chip Rows */}
      <div className="space-y-2.5 rounded-lg border border-[#141311]/12 bg-[#FAF8F4] p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-16 shrink-0 text-[10.5px] font-semibold text-[#5C5850]">
            Affects
          </span>
          {AFFECTS_CHIPS.map((chip) => {
            const active = affects.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setAffects((prev) => toggleInList(prev, chip))}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                    : 'border-[#141311]/15 bg-[#F5F2EB] text-[#4A463F] hover:border-[#141311]/40'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-16 shrink-0 text-[10.5px] font-semibold text-[#5C5850]">
            Looks like
          </span>
          {LOOKS_LIKE_CHIPS.map((chip) => {
            const active = looksLike.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setLooksLike((prev) => toggleInList(prev, chip))}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#D94826] bg-[#D94826] text-white'
                    : 'border-[#141311]/15 bg-[#F5F2EB] text-[#4A463F] hover:border-[#141311]/40'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-16 shrink-0 text-[10.5px] font-semibold text-[#5C5850]">
            Context
          </span>
          {CONTEXT_CHIPS.map((chip) => {
            const active = contexts.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setContexts((prev) => toggleInList(prev, chip))}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                    : 'border-[#141311]/15 bg-[#F5F2EB] text-[#4A463F] hover:border-[#141311]/40'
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
        {displayedTerms.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#141311]/20 bg-[#FAF8F4] p-6 text-center text-xs font-medium text-[#5C5850]">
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
                className="space-y-3 overflow-hidden rounded-xl border border-[#141311]/12 bg-[#FAF8F4] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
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
                            {cat?.shortLabel}
                          </span>
                        );
                      })}
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#141311]">{term.title}</h3>
                    <p className="mt-0.5 text-xs text-[#5C5850]">{term.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleTray(term)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        isSelected
                          ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                          : 'border-[#141311]/15 bg-[#F5F2EB] text-[#141311] hover:border-[#D94826] hover:bg-[#D94826] hover:text-white'
                      }`}
                    >
                      {isSelected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {isSelected ? 'Added' : 'Tray'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTerm(term)}
                      title="Open full details"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#141311]/15 bg-[#F5F2EB] text-[#5C5850] hover:bg-[#141311] hover:text-white"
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
