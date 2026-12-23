import { INTENT_HUBS } from '../data/categories';

const DOMAIN_MATRIX_BOOST = {
  'make it better': {
    'web-design': ['whitespace', 'swiss-grid', 'visual-hierarchy', 'dark-mode-elevation'],
    'app-design': ['progressive-disclosure', 'thumb-zone', 'segmented-control'],
    animations: ['cubic-bezier-easing', 'stagger-animation', 'spring-physics'],
    games: ['hitstop', 'particle-burst-telegraphing', 'input-buffering'],
    graphics: ['visual-hierarchy', 'whitespace', 'color-palette-restraint'],
    visuals: ['global-illumination', 'pbr-roughness', 'color-grading'],
  },
  'make it modern': {
    'web-design': ['bento-grid', 'glassmorphism', 'asymmetrical-layout'],
    'app-design': ['bottom-sheet', 'pill-badges', 'safe-area-insets'],
    animations: ['spring-physics', 'shared-element-transition', 'backdrop-blur-reveal'],
    games: ['cel-shading', 'fresnel-rim-shader', 'isometric-projection'],
    graphics: ['editorial-layout', 'swiss-grid', 'kerning-tracking'],
    visuals: ['volumetric-lighting', 'depth-of-field', 'rim-lighting'],
  },
  'looks flat': {
    'web-design': ['dark-mode-elevation', 'split-screen-layout', 'neubrutalism'],
    'app-design': ['haptic-affordance', 'bottom-tab-bar', 'empty-state'],
    animations: ['parallax-scrolling', 'scroll-linked-scrubbing', 'magnetic-cursor'],
    games: ['screen-shake', 'particle-burst-telegraphing', 'squash-and-stretch'],
    graphics: ['duotone', 'grain-risograph', 'flat-vs-skeuomorphism'],
    visuals: ['ambient-occlusion', 'rim-lighting', 'subsurface-scattering'],
  },
  'feels stiff': {
    'web-design': ['micro-interaction', 'magnetic-cursor', 'skeleton-screen'],
    'app-design': ['pull-to-refresh', 'snackbar-toast', 'haptic-affordance'],
    animations: ['spring-physics', 'anticipation-frame', 'morphing'],
    games: ['coyote-time', 'follow-through', 'anticipation-frame'],
    graphics: ['kinetic-typography', 'morphing', 'grain-risograph'],
    visuals: ['film-grain', 'golden-hour', 'depth-of-field'],
  },
  'make it pop': {
    'web-design': ['hero-section', 'color-palette-restraint', 'editorial-layout'],
    'app-design': ['fab', 'pill-badges', 'haptic-affordance'],
    animations: ['magnetic-cursor', 'kinetic-typography', 'shimmer-effect'],
    games: ['chromatic-aberration', 'fresnel-rim-shader', 'particle-burst-telegraphing'],
    graphics: ['duotone', 'halftone-pattern', 'neubrutalism'],
    visuals: ['rim-lighting', 'duotone', 'volumetric-lighting'],
  },
};

export function matchSlopTerms(terms, rawInput, domainId = 'all', limit = 8) {
  const query = (rawInput || '').trim().toLowerCase();
  const tokens = query
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !['it', 'the', 'make', 'more', 'too', 'feel', 'feels', 'look', 'looks', 'very'].includes(t));

  // Detect matching intent hub matrix row
  let matchedIntentKey = null;
  for (const hub of INTENT_HUBS) {
    if (
      query &&
      hub.triggers.some((trig) => query.includes(trig) || trig.includes(query))
    ) {
      matchedIntentKey = hub.label.toLowerCase();
      break;
    }
  }

  const scored = terms.map((term) => {
    let score = 0;

    // Domain match bonus
    if (domainId === 'all') {
      score += 4;
    } else if (term.categories.includes(domainId)) {
      score += 24;
    } else {
      score -= 10;
    }

    // Mapping matrix direct boost from spec PDF
    if (matchedIntentKey && DOMAIN_MATRIX_BOOST[matchedIntentKey]) {
      const domainList =
        domainId !== 'all'
          ? DOMAIN_MATRIX_BOOST[matchedIntentKey][domainId] || []
          : Object.values(DOMAIN_MATRIX_BOOST[matchedIntentKey]).flat();
      if (domainList.includes(term.id)) {
        score += 36;
      }
    }

    if (query) {
      const titleLower = term.title.toLowerCase();
      const replacesLower = (term.replaces || '').toLowerCase();
      const summaryLower = (term.summary || '').toLowerCase();

      if (titleLower.includes(query)) score += 30;
      if (replacesLower.includes(query)) score += 26;

      for (const trigger of term.slopTriggers || []) {
        const trigLower = trigger.toLowerCase();
        if (trigLower === query) {
          score += 40;
        } else if (trigLower.includes(query) || query.includes(trigLower)) {
          score += 20;
        }
      }

      for (const token of tokens) {
        if (titleLower.includes(token)) score += 10;
        if (replacesLower.includes(token)) score += 8;
        if (summaryLower.includes(token)) score += 4;
        if ((term.slopTriggers || []).some((tr) => tr.toLowerCase().includes(token))) {
          score += 12;
        }
      }
    } else {
      // No query: surface flagship multi-domain terms
      score += term.categories.length * 6;
    }

    return { term, score };
  });

  scored.sort((a, b) => b.score - a.score || a.term.title.localeCompare(b.term.title));

  return scored
    .filter((entry) => (domainId === 'all' ? entry.score > 0 : entry.score >= 10))
    .slice(0, limit)
    .map((entry) => entry.term);
}

export function getIntentGroupForTerm(term) {
  if (term?.intent) {
    const explicit = INTENT_HUBS.find((h) => h.id === term.intent);
    if (explicit) return explicit;
  }
  const triggerText = `${(term.slopTriggers || []).join(' ')} ${term.replaces || ''}`.toLowerCase();
  for (const hub of INTENT_HUBS) {
    if (hub.triggers.some((tr) => triggerText.includes(tr))) {
      return hub;
    }
  }
  return INTENT_HUBS[0];
}

/**
 * Finds symmetric aesthetic conflicts between currently selected terms.
 */
export function findTermConflicts(selectedTerms) {
  const selectedIds = new Set(selectedTerms.map((t) => t.id));
  const seen = new Set();
  const warnings = [];

  for (const term of selectedTerms) {
    for (const conflict of term.conflictsWith || []) {
      if (!selectedIds.has(conflict.id)) continue;
      const pairKey = [term.id, conflict.id].sort().join('::');
      if (seen.has(pairKey)) continue;
      seen.add(pairKey);
      const other = selectedTerms.find((t) => t.id === conflict.id);
      if (other) {
        warnings.push({
          id: pairKey,
          termA: term.title,
          termB: other.title,
          reason: conflict.reason,
        });
      }
    }
  }

  return warnings;
}

/**
 * Tier 1 client-side fuzzy reverse lookup matching visual cues, summary, slop triggers,
 * plus structured filter chips (Affects / Looks like / Context).
 */
export function reverseLookupTerms(
  terms,
  rawQuery = '',
  { affects = [], looksLike = [], contexts = [] } = {},
  limit = 5
) {
  const query = (rawQuery || '').trim().toLowerCase();
  const tokens = query
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !['the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'like', 'look', 'looks'].includes(t));

  const hasFilters = affects.length > 0 || looksLike.length > 0 || contexts.length > 0;
  if (!query && !hasFilters) {
    return [];
  }

  const scored = terms.map((term) => {
    let score = 0;

    // Structured chip filters
    for (const a of affects) {
      if ((term.affects || []).includes(a)) score += 16;
      else score -= 4;
    }
    for (const l of looksLike) {
      if ((term.looksLike || []).includes(l)) score += 16;
      else score -= 4;
    }
    for (const c of contexts) {
      if ((term.contexts || []).includes(c)) score += 14;
      else score -= 4;
    }

    if (query) {
      const cues = (term.visualCues || []).map((c) => c.toLowerCase());
      const titleLower = term.title.toLowerCase();
      const summaryLower = (term.summary || '').toLowerCase();
      const triggersLower = (term.slopTriggers || []).map((t) => t.toLowerCase());

      if (titleLower.includes(query)) score += 35;
      if (cues.some((cue) => cue.includes(query) || query.includes(cue))) score += 32;
      if (triggersLower.some((tr) => tr.includes(query) || query.includes(tr))) score += 22;
      if (summaryLower.includes(query)) score += 18;

      for (const token of tokens) {
        if (titleLower.includes(token)) score += 12;
        if (cues.some((cue) => cue.includes(token))) score += 14;
        if (triggersLower.some((tr) => tr.includes(token))) score += 8;
        if (summaryLower.includes(token)) score += 6;
      }
    }

    return { term, score };
  });

  scored.sort((a, b) => b.score - a.score || a.term.title.localeCompare(b.term.title));
  return scored
    .filter((entry) => entry.score > 0)
    .slice(0, limit)
    .map((entry) => entry.term);
}

