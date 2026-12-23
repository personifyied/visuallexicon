export function compilePrompt(terms, mode = 'imageGen', originalVague = '') {
  if (!terms || terms.length === 0) return '';

  const cleanTerms = terms.filter(Boolean);

  if (mode === 'imageGen') {
    const snippets = cleanTerms.map((t) => t.prompts?.imageGen || t.title).join(', ');
    return cleanTerms.length === 1
      ? `${snippets}.`
      : `${snippets}, cohesive art direction, high visual clarity.`;
  }

  if (mode === 'webCss') {
    const intro = originalVague.trim()
      ? `Upgrade this interface (replacing "${originalVague.trim()}") using these concrete techniques:\n`
      : `Apply the following concrete UI/CSS techniques:\n`;
    const bullets = cleanTerms
      .map((t) => `- **${t.title}**: ${t.prompts?.webCss || t.summary}`)
      .join('\n');
    return `${intro}${bullets}`;
  }

  // godot
  const intro = originalVague.trim()
    ? `Implement these Godot 4 upgrades (instead of "${originalVague.trim()}"):\n`
    : `Implement the following techniques in Godot 4:\n`;
  const bullets = cleanTerms
    .map((t) => `- **${t.title}**: ${t.prompts?.godot || t.summary}`)
    .join('\n');
  return `${intro}${bullets}`;
}

export function getModeLabel(mode) {
  switch (mode) {
    case 'imageGen':
      return 'Image Gen';
    case 'webCss':
      return 'Web / CSS';
    case 'godot':
      return 'Game Dev (Godot 4)';
    default:
      return mode;
  }
}
