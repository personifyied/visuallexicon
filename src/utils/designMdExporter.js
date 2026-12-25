/**
 * Generates DESIGN.md v2 documents with YAML frontmatter, {token.refs} prose,
 * checkable Anti-Slop Constraints, and Known Gaps.
 */

const CATEGORY_DEFAULTS = {
  'web-design': {
    label: 'Website Design',
    typography: {
      sans: 'Inter, system-ui, sans-serif',
      mono: 'JetBrains Mono, ui-monospace, monospace',
      tracking: '-0.03em',
    },
    rounded: {
      card: '16px',
      pill: '9999px',
    },
    spacing: {
      'section-y': '96px',
      'card-gap': '16px',
    },
    motion: {
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      'hover-lift': 'translateY(-1px)',
    },
    gaps: 'Does not specify error toast states, dense enterprise spreadsheet tables, or print-only media rules.',
  },
  'phone-apps': {
    label: 'Phone Apps',
    typography: {
      sans: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', sans-serif",
      mono: 'SF Mono, ui-monospace, monospace',
      tracking: '-0.02em',
    },
    rounded: {
      card: '24px',
      sheet: '32px',
      pill: '9999px',
    },
    spacing: {
      'safe-bottom': '34px',
      'touch-target': '44px',
      'card-gap': '12px',
    },
    motion: {
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      spring: 'stiffness: 320, damping: 28',
    },
    gaps: 'Does not define desktop multi-column layouts, keyboard shortcut overlays, or landscape tablet split views.',
  },
  'pc-apps': {
    label: 'PC / Desktop Apps',
    typography: {
      sans: 'Inter, system-ui, sans-serif',
      mono: 'JetBrains Mono, ui-monospace, monospace',
      tracking: '-0.02em',
    },
    rounded: {
      window: '12px',
      panel: '10px',
      badge: '6px',
    },
    spacing: {
      'sidebar-w': '240px',
      'panel-gap': '8px',
      'toolbar-h': '40px',
    },
    motion: {
      easing: 'cubic-bezier(0.2, 0, 0, 1)',
      'hover-transition': '120ms ease-out',
    },
    gaps: 'Does not specify touch-first mobile navigation, marketing hero photography, or onboarding carousels.',
  },
  games: {
    label: 'Games',
    typography: {
      display: 'Space Grotesk, system-ui, sans-serif',
      mono: 'JetBrains Mono, ui-monospace, monospace',
      tracking: '0.02em',
    },
    rounded: {
      hud: '8px',
      slot: '4px',
    },
    spacing: {
      'hud-margin': '20px',
      'grid-gap': '8px',
    },
    motion: {
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      'hitstop-ms': '50ms',
      'coyote-time-ms': '120ms',
    },
    gaps: 'Does not define web form validation states, long-form editorial prose, or responsive mobile checkout flows.',
  },
};

function yamlQuote(value) {
  return JSON.stringify(String(value));
}

function buildYamlBlock(obj, indent = 0) {
  const pad = '  '.repeat(indent);
  return Object.entries(obj)
    .map(([key, val]) => {
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        return `${pad}${key}:\n${buildYamlBlock(val, indent + 1)}`;
      }
      return `${pad}${key}: ${yamlQuote(val)}`;
    })
    .join('\n');
}

function paletteToColorTokens(palette = []) {
  const names = ['canvas-base', 'surface-card', 'text-primary', 'accent', 'highlight'];
  const tokens = {};
  const list = palette.length > 0 ? palette : ['#0B0D11', '#131720', '#F5F5F7', '#5E6AD2'];
  list.forEach((hex, idx) => {
    const name = names[idx] || `swatch-${idx + 1}`;
    tokens[name] = hex;
  });
  return tokens;
}

export function generateArchetypeDesignMd(archetype, allTerms = []) {
  const catDefaults = CATEGORY_DEFAULTS[archetype.category] || CATEGORY_DEFAULTS['web-design'];
  const colors = paletteToColorTokens(archetype.palette);
  const colorKeys = Object.keys(colors);
  const primaryRef = `{colors.${colorKeys[0]}}`;
  const surfaceRef = `{colors.${colorKeys[1] || colorKeys[0]}}`;
  const textRef = `{colors.${colorKeys[2] || colorKeys[0]}}`;
  const accentRef = `{colors.${colorKeys[3] || colorKeys[colorKeys.length - 1]}}`;

  const frontmatter = {
    name: archetype.title,
    category: archetype.category,
    version: '2.0.0',
    colors,
    typography: catDefaults.typography,
    rounded: catDefaults.rounded,
    spacing: catDefaults.spacing,
    motion: catDefaults.motion,
  };

  const linkedTerms = (archetype.termIds || [])
    .map((id) => allTerms.find((t) => t.id === id))
    .filter(Boolean);

  const termBullets =
    linkedTerms.length > 0
      ? linkedTerms
          .map((t) => `- **${t.title}:** ${t.summary}`)
          .join('\n')
      : (archetype.termIds || []).map((id) => `- **${id}**`).join('\n');

  const antiSlopChecklist = (archetype.antiSlop || [])
    .map((rule) => `- [ ] ${rule}`)
    .join('\n');

  const roundedKeys = Object.keys(catDefaults.rounded);
  const spacingKeys = Object.keys(catDefaults.spacing);

  return `---
${buildYamlBlock(frontmatter)}
---

# DESIGN.md — ${archetype.title} Archetype

## 1. Visual Theme & Atmosphere
${archetype.vibe}. Built on a deliberate palette pairing ${primaryRef} and ${surfaceRef} with ${textRef} foregrounds and ${accentRef} as the focused accent. Avoid repeating raw hex values inside component styles; always reference the YAML tokens above.

## 2. Core Components & Layout
- **Surface Hierarchy:** Anchor the base canvas on ${primaryRef} and elevate primary containers to ${surfaceRef} with \`{rounded.${roundedKeys[0]}}\` corners.
- **Typography:** Set UI copy in \`{typography.${Object.keys(catDefaults.typography)[0]}}\` with \`{typography.tracking}\` tracking, reserving \`{typography.mono}\` for labels, shortcut badges, and tabular readouts.
- **Spacing & Rhythm:** Maintain \`{spacing.${spacingKeys[0]}}\` outer rhythm and \`{spacing.${spacingKeys[1] || spacingKeys[0]}}\` between sibling components.
- **Motion:** Drive state transitions and reveals with \`{motion.easing}\`.

## 3. Linked Lexicon Techniques
${termBullets}

## 4. Checkable Anti-Slop Constraints
${antiSlopChecklist}
- [ ] Reference design tokens (\`{colors.*}\`, \`{typography.*}\`, \`{rounded.*}\`) instead of inline hex values.

## 5. Known Gaps
- ${catDefaults.gaps}
`;
}

export function generateTrayDesignMd(selectedTerms = [], title = 'Custom Lexicon Stack') {
  const categoryCounts = {};
  selectedTerms.forEach((t) => {
    (t.categories || []).forEach((c) => {
      categoryCounts[c] = (categoryCounts[c] || 0) + 1;
    });
  });

  const dominantRaw = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'web-design';
  const mappedCategory =
    dominantRaw === 'app-design'
      ? 'phone-apps'
      : dominantRaw === 'games'
      ? 'games'
      : 'web-design';
  const catDefaults = CATEGORY_DEFAULTS[mappedCategory] || CATEGORY_DEFAULTS['web-design'];

  const colors = {
    'canvas-base': '#0B0D11',
    'surface-card': '#131720',
    'border-hairline': 'rgba(255, 255, 255, 0.08)',
    'text-primary': '#F5F5F7',
    accent: '#D94826',
  };

  const frontmatter = {
    name: title,
    category: mappedCategory,
    version: '2.0.0',
    colors,
    typography: catDefaults.typography,
    rounded: catDefaults.rounded,
    spacing: catDefaults.spacing,
    motion: catDefaults.motion,
  };

  const termRules = selectedTerms
    .map((t) => {
      const impl = t.prompts?.webCss || t.prompts?.godot || t.prompts?.imageGen || t.summary;
      return `- **${t.title}:** ${t.summary}\n  - *Implementation note:* ${impl}`;
    })
    .join('\n');

  const antiSlop = [
    ...selectedTerms
      .filter((t) => t.replaces)
      .slice(0, 5)
      .map((t) => `Replace vague "${t.replaces.replace(/\.$/, '')}" intent with explicit ${t.title} rules.`),
    'Keep surface hierarchy clear between `{colors.canvas-base}` and `{colors.surface-card}`.',
    'Do not scatter raw hex values inside components; reference `{colors.*}` tokens only.',
  ];

  const roundedKeys = Object.keys(catDefaults.rounded);
  const spacingKeys = Object.keys(catDefaults.spacing);

  return `---
${buildYamlBlock(frontmatter)}
---

# DESIGN.md — ${title}

## 1. Visual Theme & Atmosphere
Custom prompt specification compiled from ${selectedTerms.length} Lexicon term${selectedTerms.length === 1 ? '' : 's'}. Anchors surfaces on \`{colors.canvas-base}\` and \`{colors.surface-card}\` with \`{colors.accent}\` for active affordances and \`1px solid {colors.border-hairline}\` structural dividers.

## 2. Core Tokens & Layout Rules
- **Typography:** \`{typography.${Object.keys(catDefaults.typography)[0]}}\` with \`{typography.tracking}\` heading tracking; \`{typography.mono}\` for tokens and readouts.
- **Corners & Rhythm:** \`{rounded.${roundedKeys[0]}}\` on cards, \`{spacing.${spacingKeys[0]}}\` outer rhythm, and \`{motion.easing}\` transitions.

## 3. Selected Lexicon Specification
${termRules}

## 4. Checkable Anti-Slop Constraints
${antiSlop.map((rule) => `- [ ] ${rule}`).join('\n')}

## 5. Known Gaps
- Auto-generated from the active Lexicon Prompt Tray; verify specific brand palette, accessibility contrast ratios, and responsive breakpoints before shipping.
- ${catDefaults.gaps}
`;
}

export function downloadMarkdownFile(filename, content) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
