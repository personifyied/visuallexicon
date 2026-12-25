---
name: Linear Dark SaaS
category: web-design
version: 2.0.0
colors:
  canvas-base: "#0B0D11"
  surface-card: "#131720"
  surface-hover: "#1E293B"
  border-hairline: "rgba(255, 255, 255, 0.08)"
  accent: "#5E6AD2"
typography:
  sans: "Inter, system-ui, sans-serif"
  mono: "JetBrains Mono, ui-monospace, monospace"
  tracking: "-0.03em"
rounded:
  card: "12px"
  badge: "9999px"
motion:
  hover-lift: "translateY(-1px)"
---

# DESIGN.md — Linear Dark SaaS Archetype

## 1. Visual Theme & Atmosphere
High-precision developer workspace built on deep obsidian slate tiers (`{colors.canvas-base}` → `{colors.surface-card}` → `{colors.surface-hover}`), razor-thin `1px` hairlines, tight tracking, and keyboard-first affordances.

## 2. Core Components & Layout
- **Elevation:** Distinct dark surface ladder; avoid flat pure black.
- **Borders:** `1px solid {colors.border-hairline}` on all structural panels.
- **Typography:** `{typography.sans}` with `{typography.tracking}` on headings and `tabular-nums` for all data readouts.
- **Keyboard Affordances:** Prominent `[Cmd+K]` shortcut badges in `{typography.mono}`.

## 3. Checkable Anti-Slop Constraints
- [ ] Never use pure `#000000` for the main canvas.
- [ ] No borders thicker than `1px`.
- [ ] No blurred drop shadows on dark cards.
- [ ] No saturated neon background gradients.

## 4. Known Gaps
- Does not define marketing hero photography, illustration styles, or light-mode polarity.
