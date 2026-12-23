export const CATEGORIES = [
  {
    id: 'web-design',
    label: 'Web Design',
    shortLabel: 'Web Design',
    color: '#1D4ED8', // cobalt ink
    glow: 'rgba(29, 78, 216, 0.16)',
    bg: 'rgba(29, 78, 216, 0.08)',
    border: 'rgba(29, 78, 216, 0.28)',
    description: 'Layouts, hierarchy, surfaces, and structural web UI patterns.',
    intentPrompt: 'Make it look modern, uncluttered, organized, or premium',
  },
  {
    id: 'app-design',
    label: 'App Design',
    shortLabel: 'App Design',
    color: '#047857', // forest ink
    glow: 'rgba(4, 120, 87, 0.16)',
    bg: 'rgba(4, 120, 87, 0.08)',
    border: 'rgba(4, 120, 87, 0.28)',
    description: 'Mobile ergonomics, touch controls, feedback, and navigation patterns.',
    intentPrompt: 'Make it easier to use on mobile, less clunky, and app-native',
  },
  {
    id: 'animations',
    label: 'Animations',
    shortLabel: 'Animations',
    color: '#6D28D9', // plum ink
    glow: 'rgba(109, 40, 217, 0.16)',
    bg: 'rgba(109, 40, 217, 0.08)',
    border: 'rgba(109, 40, 217, 0.28)',
    description: 'Motion curves, physics, transitions, and scroll-driven polish.',
    intentPrompt: 'Fix stiff motion, make it smoother, add polish and life',
  },
  {
    id: 'games',
    label: 'Games & Feel',
    shortLabel: 'Games & Feel',
    color: '#C2410C', // vermilion ink
    glow: 'rgba(194, 65, 12, 0.16)',
    bg: 'rgba(194, 65, 12, 0.08)',
    border: 'rgba(194, 65, 12, 0.28)',
    description: 'Game feel "juice", combat responsiveness, shaders, and stylized art.',
    intentPrompt: 'Make it feel punchy, tactile, heavy, or give it a distinct art style',
  },
  {
    id: 'graphics',
    label: 'Graphics & Type',
    shortLabel: 'Graphics & Type',
    color: '#BE185D', // rose ink
    glow: 'rgba(190, 24, 93, 0.16)',
    bg: 'rgba(190, 24, 93, 0.08)',
    border: 'rgba(190, 24, 93, 0.28)',
    description: 'Composition, color restraint, print textures, and typography craft.',
    intentPrompt: 'Make it look professional, fix the text, make the composition pop',
  },
  {
    id: 'visuals',
    label: 'Visuals & Lighting',
    shortLabel: 'Visuals & Lighting',
    color: '#A16207', // ochre ink
    glow: 'rgba(161, 98, 7, 0.16)',
    bg: 'rgba(161, 98, 7, 0.08)',
    border: 'rgba(161, 98, 7, 0.28)',
    description: 'Physically based lighting, depth, camera optics, and atmosphere.',
    intentPrompt: 'Make it photorealistic, cinematic, and less flat or CGI',
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const INTENT_HUBS = [
  {
    id: 'intent-make-it-better',
    label: 'Make it better',
    shortLabel: '"Make it better"',
    triggers: ['make it better', 'better', 'cleaner', 'clean', 'professional', 'cluttered', 'organized', 'polish'],
    color: '#0F766E',
    description: 'Structure, hierarchy, breathing room, and clarity upgrades.',
  },
  {
    id: 'intent-make-it-modern',
    label: 'Make it modern',
    shortLabel: '"Make it modern"',
    triggers: ['modern', 'sleek', 'premium', 'cool', 'fresh', 'stylish', 'translucent'],
    color: '#4338CA',
    description: 'Contemporary surfaces, physics, depth, and clean editorial structure.',
  },
  {
    id: 'intent-looks-flat',
    label: 'Looks flat',
    shortLabel: '"Looks flat"',
    triggers: ['looks flat', 'flat', 'boring', 'depth', 'fake', 'cgi', 'floating', 'bland'],
    color: '#B45309',
    description: 'Add parallax, contact shadows, rim highlights, and layered elevation.',
  },
  {
    id: 'intent-feels-stiff',
    label: 'Feels stiff',
    shortLabel: '"Feels stiff"',
    triggers: ['feels stiff', 'stiff', 'robotic', 'rigid', 'smooth', 'clunky', 'unresponsive', 'unfair', 'sudden'],
    color: '#7E22CE',
    description: 'Replace linear cuts with springs, anticipation, easing, and input forgiveness.',
  },
  {
    id: 'intent-make-it-pop',
    label: 'Make it pop',
    shortLabel: '"Make it pop"',
    triggers: ['make it pop', 'pop', 'stand out', 'punchy', 'impact', 'heavy', 'cinematic', 'atmospheric', 'movie'],
    color: '#BE123C',
    description: 'Contrast, focal lighting, impact feedback, and bold graphic presence.',
  },
];

export const SLOP_PRESETS = [
  'make it better',
  'make it modern',
  'looks flat',
  'feels stiff',
  'make it pop',
  'looks fake',
  'too cluttered',
  'hits feel weak',
];
