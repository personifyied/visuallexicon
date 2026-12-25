import React, { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Network,
  Layers,
  Monitor,
  Smartphone,
  Globe,
  Gamepad2,
  Search,
  X,
  ImageOff,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { generateArchetypeDesignMd, downloadMarkdownFile } from '../utils/designMdExporter';

const ARCH_CATEGORIES = [
  { id: 'all', label: 'All References', icon: Layers },
  { id: 'web-design', label: 'Website Design', icon: Globe },
  { id: 'phone-apps', label: 'Phone Apps', icon: Smartphone },
  { id: 'pc-apps', label: 'PC / Desktop Apps', icon: Monitor },
  { id: 'games', label: 'Games', icon: Gamepad2 },
];

const ARCH_CATEGORY_LABELS = {
  'web-design': 'Website Design',
  'phone-apps': 'Phone Apps',
  'pc-apps': 'PC / Desktop',
  games: 'Games',
};

const PROMPT_TABS = [
  { id: 'imageGen', label: 'Image Gen' },
  { id: 'webCss', label: 'Web / CSS' },
  { id: 'godot', label: 'Godot 4' },
];

function ArchetypeCard({
  arch,
  termMap,
  onOpenTerm,
  onLoadIntoTray,
  onViewOnGraph,
  allTerms,
}) {
  const [imgError, setImgError] = useState(false);
  const [promptMode, setPromptMode] = useState('imageGen');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedHex, setCopiedHex] = useState('');
  const [checkedRules, setCheckedRules] = useState(() => new Set());

  const linkedTerms = useMemo(
    () => (arch.termIds || []).map((id) => termMap.get(id)).filter(Boolean),
    [arch.termIds, termMap]
  );

  const activePrompt = arch.prompts?.[promptMode] || arch.prompts?.imageGen || arch.vibe;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1600);
    } catch {
      // ignore
    }
  };

  const handleCopyHex = async (hex) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(''), 1200);
    } catch {
      // ignore
    }
  };

  const toggleRule = (idx) => {
    setCheckedRules((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleDownloadMd = () => {
    const md = generateArchetypeDesignMd(arch, allTerms);
    downloadMarkdownFile(`${arch.id}-DESIGN.md`, md);
  };

  const p0 = arch.palette?.[0] || '#0B0D11';
  const p1 = arch.palette?.[1] || '#131720';
  const p2 = arch.palette?.[2] || '#38BDF8';
  const p3 = arch.palette?.[3] || '#818CF8';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#131720] text-[#F5F5F7] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.65)] transition-colors hover:border-white/20">
      {/* Visual Anatomy Thumbnail */}
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#0B0D11]">
        {!imgError ? (
          <img
            src={arch.imagePath}
            alt={`${arch.title} visual anatomy reference`}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="relative flex h-full w-full flex-col justify-between p-4"
            style={{
              background: `linear-gradient(135deg, ${p0} 0%, ${p1} 52%, ${p2}33 100%)`,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 font-mono text-[10px] text-slate-300 backdrop-blur-md">
                <ImageOff className="h-3 w-3 text-slate-400" />
                /references/{arch.id}.jpg
              </span>
              <span className="rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-md">
                {ARCH_CATEGORY_LABELS[arch.category] || arch.category}
              </span>
            </div>
            {/* Decorative mini palette strip preview */}
            <div className="space-y-2">
              <div className="font-serif text-lg leading-tight text-white/95 drop-shadow">
                {arch.title}
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full border border-white/15 bg-black/30">
                {(arch.palette || []).map((hex, i) => (
                  <div key={`${hex}-${i}`} className="h-full flex-1" style={{ backgroundColor: hex }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Category Badge overlay when image loads */}
        {!imgError && (
          <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
            {ARCH_CATEGORY_LABELS[arch.category] || arch.category}
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col gap-3.5 p-4">
        {/* Title, Vibe & Palette Swatches */}
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-serif text-xl font-normal leading-snug text-white">
              {arch.title}
            </h3>
            <div className="flex shrink-0 items-center gap-1 pt-1" title="Hover to view hex, click to copy">
              {(arch.palette || []).map((hex, i) => (
                <button
                  key={`${hex}-${i}`}
                  type="button"
                  title={copiedHex === hex ? `Copied ${hex}` : hex}
                  aria-label={`Copy color ${hex}`}
                  onClick={() => handleCopyHex(hex)}
                  className="group/swatch relative h-4 w-4 rounded-full border border-white/25 transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-[#D94826]"
                  style={{ backgroundColor: hex }}
                >
                  <span className="pointer-events-none absolute -top-7 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded bg-[#0B0D11] px-1.5 py-0.5 font-mono text-[9px] text-white opacity-0 shadow-lg ring-1 ring-white/15 transition-opacity group-hover/swatch:opacity-100">
                    {copiedHex === hex ? 'Copied!' : hex}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">{arch.vibe}</p>
        </div>

        {/* Linked Term Pills */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Linked Terms ({linkedTerms.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {linkedTerms.map((term) => {
              const cat = CATEGORY_MAP[term.categories[0]];
              return (
                <button
                  key={term.id}
                  type="button"
                  onClick={() => onOpenTerm(term)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: cat?.color || p3 }}
                  />
                  {term.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Checkable Anti-Slop Rules */}
        <div className="space-y-1.5 rounded-xl border border-white/[0.07] bg-[#0B0D11]/70 p-3">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Anti-Slop Rules</span>
            <span className="font-mono text-[10px] text-slate-500">
              {checkedRules.size}/{arch.antiSlop?.length || 0}
            </span>
          </div>
          <ul className="space-y-1">
            {(arch.antiSlop || []).map((rule, idx) => {
              const isChecked = checkedRules.has(idx);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleRule(idx)}
                    className={`flex w-full items-start gap-2 rounded px-1 py-0.5 text-left text-[11px] transition-colors hover:bg-white/[0.04] ${
                      isChecked ? 'text-slate-500 line-through' : 'text-slate-300'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                        isChecked
                          ? 'border-emerald-500 bg-emerald-500 text-[#0B0D11]'
                          : 'border-white/25 bg-transparent'
                      }`}
                    >
                      {isChecked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span>{rule}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Prompt Mode Switcher + Copy */}
        <div className="mt-auto space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-md border border-white/10 bg-[#0B0D11] p-0.5">
              {PROMPT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setPromptMode(tab.id);
                    setCopiedPrompt(false);
                  }}
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                    promptMode === tab.id
                      ? 'bg-[#D94826] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[10.5px] font-semibold text-white transition-colors hover:bg-white/15"
            >
              {copiedPrompt ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copiedPrompt ? 'Copied!' : 'Copy Prompt'}
            </button>
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onLoadIntoTray(linkedTerms)}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-[10.5px] font-semibold text-white transition-colors hover:bg-[#D94826]"
            >
              <Layers className="h-3 w-3 shrink-0" />
              <span className="truncate">Load Tray</span>
            </button>
            <button
              type="button"
              onClick={() => onViewOnGraph(arch)}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[10.5px] font-semibold text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              <Network className="h-3 w-3 shrink-0" />
              <span className="truncate">Graph</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadMd}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[10.5px] font-semibold text-slate-200 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200"
            >
              <Download className="h-3 w-3 shrink-0" />
              <span className="truncate">DESIGN.md</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ReferencesView({
  archetypes = [],
  terms = [],
  searchQuery = '',
  onOpenTerm,
  onLoadIntoTray,
  onViewOnGraph,
  hasTray = false,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [localSearch, setLocalSearch] = useState('');

  const termMap = useMemo(() => new Map(terms.map((t) => [t.id, t])), [terms]);

  const counts = useMemo(() => {
    const map = { all: archetypes.length };
    archetypes.forEach((a) => {
      map[a.category] = (map[a.category] || 0) + 1;
    });
    return map;
  }, [archetypes]);

  const filtered = useMemo(() => {
    const q = `${localSearch} ${searchQuery}`.trim().toLowerCase();
    return archetypes.filter((arch) => {
      if (selectedCategory !== 'all' && arch.category !== selectedCategory) return false;
      if (!q) return true;
      const matchTitle = arch.title.toLowerCase().includes(q);
      const matchVibe = arch.vibe.toLowerCase().includes(q);
      const matchTerm = (arch.termIds || []).some((id) => {
        const t = termMap.get(id);
        return t && t.title.toLowerCase().includes(q);
      });
      return matchTitle || matchVibe || matchTerm;
    });
  }, [archetypes, selectedCategory, localSearch, searchQuery, termMap]);

  return (
    <div className={`mx-auto max-w-7xl px-4 py-6 sm:px-6 ${hasTray ? 'pb-28' : 'pb-16'}`}>
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#141311]/12 pb-5 lg:flex-row lg:items-end">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded border border-[#141311]/15 bg-[#ECE7DC] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#322F2B]">
              40 Design Archetypes
            </span>
          </div>
          <h2 className="font-serif text-3xl font-normal tracking-tight text-[#141311]">
            Visual Reference Library
          </h2>
          <p className="max-w-2xl text-sm text-[#5C5850]">
            Curated aesthetics across websites, phone apps, desktop software, and games. Load a reference into the Prompt Tray, spotlight its terms on the Graph, or export a YAML <code className="rounded bg-[#ECE7DC] px-1 py-0.5 font-mono text-xs">DESIGN.md</code> v2 spec.
          </p>
        </div>

        {/* Local Search */}
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E685E]" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter archetypes or terms..."
            className="w-full rounded-lg border border-[#141311]/15 bg-[#FAF8F4] py-2 pl-9 pr-8 text-xs text-[#141311] placeholder-[#6E685E] outline-none transition-colors focus:border-[#D94826]"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => setLocalSearch('')}
              aria-label="Clear reference filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E685E] hover:text-[#141311]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {ARCH_CATEGORIES.map(({ id, label, icon: Icon }) => {
          const active = selectedCategory === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedCategory(id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                  : 'border-[#141311]/15 bg-[#FAF8F4] text-[#4A463F] hover:border-[#141311]/40 hover:text-[#141311]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  active ? 'bg-white/15 text-white' : 'bg-[#ECE7DC] text-[#5C5850]'
                }`}
              >
                {counts[id] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#141311]/20 bg-[#FAF8F4] p-12 text-center text-sm text-[#5C5850]">
          No archetypes match your filter. Try clearing the search or choosing another category.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((arch) => (
            <ArchetypeCard
              key={arch.id}
              arch={arch}
              termMap={termMap}
              allTerms={terms}
              onOpenTerm={onOpenTerm}
              onLoadIntoTray={onLoadIntoTray}
              onViewOnGraph={onViewOnGraph}
            />
          ))}
        </div>
      )}
    </div>
  );
}
