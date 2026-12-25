/**
 * Compiles selected Lexicon terms into a natural, cohesive prompt grouped by role
 * (structure/layout, motion/feel, lighting/color/finish) rather than a raw comma mashup.
 */
export function compilePrompt(terms, mode = 'imageGen', originalVague = '') {
  if (!terms || terms.length === 0) return '';

  const cleanTerms = terms.filter(Boolean);
  const vague = originalVague.trim();

  if (mode === 'imageGen') {
    const layout = cleanTerms.filter((t) =>
      t.categories.some((c) => c === 'web-design' || c === 'app-design' || c === 'graphics')
    );
    const lighting = cleanTerms.filter(
      (t) => !layout.includes(t) && t.categories.includes('visuals')
    );
    const motionOrGame = cleanTerms.filter(
      (t) => !layout.includes(t) && !lighting.includes(t)
    );

    const sentences = [];
    if (layout.length > 0) {
      sentences.push(
        `Compose the scene using ${layout.map((t) => t.title).join(' and ')}: ${layout
          .map((t) => t.prompts?.imageGen || t.summary)
          .join('; ')}.`
      );
    }
    if (lighting.length > 0) {
      sentences.push(
        `Light it with ${lighting.map((t) => t.title).join(' and ')} — ${lighting
          .map((t) => t.prompts?.imageGen || t.summary)
          .join('; ')}.`
      );
    }
    if (motionOrGame.length > 0) {
      sentences.push(
        `Capture ${motionOrGame.map((t) => t.title).join(' and ')} (${motionOrGame
          .map((t) => t.prompts?.imageGen || t.summary)
          .join('; ')}).`
      );
    }
    return sentences.join(' ');
  }

  if (mode === 'webCss') {
    const intro = vague
      ? `Instead of "${vague}", upgrade the interface with these specific changes:\n`
      : `Apply these specific UI/CSS upgrades:\n`;
    const lines = cleanTerms.map(
      (t) => `• ${t.title}: ${t.prompts?.webCss || t.summary}`
    );
    return `${intro}${lines.join('\n')}`;
  }

  const intro = vague
    ? `Instead of "${vague}", implement these Godot 4 improvements:\n`
    : `Implement these Godot 4 techniques:\n`;
  const lines = cleanTerms.map(
    (t) => `• ${t.title}: ${t.prompts?.godot || t.summary}`
  );
  return `${intro}${lines.join('\n')}`;
}

export function getModeLabel(mode) {
  switch (mode) {
    case 'imageGen':
      return 'Image Gen';
    case 'webCss':
      return 'Web / CSS';
    case 'godot':
      return 'Godot 4';
    default:
      return mode;
  }
}
