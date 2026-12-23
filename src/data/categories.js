export const CATEGORIES = [
  {
    id: 'web-design',
    label: 'Web Design',
    shortLabel: 'Web Design',
    color: '#38BDF8', // sky-400
    glow: 'rgba(56, 189, 248, 0.35)',
    bg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(56, 189, 248, 0.35)',
    description: 'Layouts, hierarchy, surfaces, and structural web UI patterns.',
    intentPrompt: 'Make it look modern, uncluttered, organized, or premium',
  },
  {
    id: 'app-design',
    label: 'App Design',
    shortLabel: 'App Design',
    color: '#34D399', // emerald-400
    glow: 'rgba(52, 211, 153, 0.35)',
    bg: 'rgba(52, 211, 153, 0.12)',
    border: 'rgba(52, 211, 153, 0.35)',
    description: 'Mobile ergonomics, touch controls, feedback, and navigation patterns.',
    intentPrompt: 'Make it easier to use on mobile, less clunky, and app-native',
  },
  {
    id: 'animations',
    label: 'Animations',
    shortLabel: 'Animations',
    color: '#A78BFA', // violet-400
    glow: 'rgba(167, 139, 250, 0.35)',
    bg: 'rgba(167, 139, 250, 0.12)',
    border: 'rgba(167, 139, 250, 0.35)',
    description: 'Motion curves, physics, transitions, and scroll-driven polish.',
    intentPrompt: 'Fix stiff motion, make it smoother, add polish and life',
  },
  {
    id: 'games',
    label: 'Games & Feel',
    shortLabel: 'Games & Feel',
    color: '#FB923C', // orange-400
    glow: 'rgba(251, 146, 60, 0.35)',
    bg: 'rgba(251, 146, 60, 0.12)',
    border: 'rgba(251, 146, 60, 0.35)',
    description: 'Game feel "juice", combat responsiveness, shaders, and stylized art.',
    intentPrompt: 'Make it feel punchy, tactile, heavy, or give it a distinct art style',
  },
  {
    id: 'graphics',
    label: 'Graphics & Type',
    shortLabel: 'Graphics & Type',
    color: '#F472B6', // pink-400
    glow: 'rgba(244, 114, 182, 0.35)',
    bg: 'rgba(244, 114, 182, 0.12)',
    border: 'rgba(244, 114, 182, 0.35)',
    description: 'Composition, color restraint, print textures, and typography craft.',
    intentPrompt: 'Make it look professional, fix the text, make the composition pop',
  },
  {
    id: 'visuals',
    label: 'Visuals & Lighting',
    shortLabel: 'Visuals & Lighting',
    color: '#FACC15', // yellow-400
    glow: 'rgba(250, 204, 21, 0.35)',
    bg: 'rgba(250, 204, 21, 0.12)',
    border: 'rgba(250, 204, 21, 0.35)',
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
    color: '#22D3EE',
    description: 'Structure, hierarchy, breathing room, and clarity upgrades.',
  },
  {
    id: 'intent-make-it-modern',
    label: 'Make it modern',
    shortLabel: '"Make it modern"',
    triggers: ['modern', 'sleek', 'premium', 'cool', 'fresh', 'stylish', 'translucent'],
    color: '#818CF8',
    description: 'Contemporary surfaces, physics, depth, and clean editorial structure.',
  },
  {
    id: 'intent-looks-flat',
    label: 'Looks flat',
    shortLabel: '"Looks flat"',
    triggers: ['looks flat', 'flat', 'boring', 'depth', 'fake', 'cgi', 'floating', 'bland'],
    color: '#F59E0B',
    description: 'Add parallax, contact shadows, rim highlights, and layered elevation.',
  },
  {
    id: 'intent-feels-stiff',
    label: 'Feels stiff',
    shortLabel: '"Feels stiff"',
    triggers: ['feels stiff', 'stiff', 'robotic', 'rigid', 'smooth', 'clunky', 'unresponsive', 'unfair', 'sudden'],
    color: '#C084FC',
    description: 'Replace linear cuts with springs, anticipation, easing, and input forgiveness.',
  },
  {
    id: 'intent-make-it-pop',
    label: 'Make it pop',
    shortLabel: '"Make it pop"',
    triggers: ['make it pop', 'pop', 'stand out', 'punchy', 'impact', 'heavy', 'cinematic', 'atmospheric', 'movie'],
    color: '#FB7185',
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
