---
name: Apple Product Page
category: web-design
version: 2.0.0
colors:
  canvas-dark: "#000000"
  surface-elevated: "#161617"
  canvas-light: "#F5F5F7"
  text-primary-dark: "#F5F5F7"
  text-muted: "#86868B"
  border-hairline: "rgba(255, 255, 255, 0.08)"
  accent: "#0071E3"
typography:
  display-font: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif"
  display-tracking: "-0.04em"
  display-line-height: "1.05"
  body-size: "18px"
rounded:
  card: "24px"
  pill: "9999px"
spacing:
  section-y: "120px"
  bento-gap: "16px"
motion:
  easing: "cubic-bezier(0.16, 1, 0.3, 1)"
---

# DESIGN.md — Apple Product Page Archetype

## 1. Visual Theme & Atmosphere
Ultra-clean, dramatic hardware presentation with extreme negative space, alternating `{colors.canvas-dark}` and `{colors.canvas-light}` bands, and zero decorative clutter.

## 2. Core Components & Layout
- **Sticky Nav:** `48px` height, `backdrop-filter: blur(20px)`, `rgba(0,0,0,0.72)`, `1px` bottom hairline `{colors.border-hairline}`, single `{rounded.pill}` `Buy` CTA in `{colors.accent}`.
- **Hero Section:** Full-viewport `{colors.canvas-dark}` with `{typography.display-tracking}` tight-tracked display headlines and `{typography.body-size}` muted subheads (`{colors.text-muted}`).
- **Bento Grid:** `{colors.surface-elevated}` cards on `{colors.canvas-dark}` with `{rounded.card}` radius and `{spacing.bento-gap}` uniform gaps—one massive stat or spec per card.
- **Motion:** Scroll-linked scrubbing reveals using `{motion.easing}`.

## 3. Checkable Anti-Slop Constraints
- [ ] No heavy drop shadows (`box-shadow`) on Bento cards.
- [ ] No glowing neon card borders or purple/indigo SaaS gradients.
- [ ] No second accent hue competing with `{colors.accent}`.
- [ ] No inline hex codes inside component bodies; reference tokens only.

## 4. Known Gaps
- Does not specify dense enterprise data tables, multi-step forms, or error toast states.
