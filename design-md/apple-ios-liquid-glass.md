---
name: Apple iOS / Liquid Glass
category: phone-apps
version: 2.0.0
colors:
  chrome-glass: "rgba(28, 28, 30, 0.65)"
  specular-border: "rgba(255, 255, 255, 0.12)"
  surface-grouped: "#2C2C2E"
  accent: "#0A84FF"
rounded:
  outer-container: "24px"
  inner-control: "14px"
motion:
  spring: "cubic-bezier(0.32, 0.72, 0, 1)"
  press-scale: "0.97"
---

# DESIGN.md — Apple iOS / Liquid Glass Archetype

## 1. Visual Theme & Atmosphere
Utilitarian native iOS/macOS app chrome featuring heavy vibrancy blur (`backdrop-filter: blur(24px) saturate(180%)`), concentric squircle corner math, and spring-physics sheets.

## 2. Core Components & Layout
- **Concentric Corners:** Outer radius minus padding equals inner radius (`{rounded.outer-container}` → `{rounded.inner-control}`).
- **Safe Area Insets:** Always pad with `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`.
- **Inset Grouped Lists:** Rounded `{colors.surface-grouped}` rows with `0.5px` inset hairline dividers.
- **Motion:** Damped spring `{motion.spring}` and `active:scale-[{motion.press-scale}]` press feedback.

## 3. Checkable Anti-Slop Constraints
- [ ] No marketing hero banners or giant empty scroll sections.
- [ ] No heavy black drop shadows or harsh neon glowing borders.
- [ ] All primary interactive targets must be at least `44×44px`.

## 4. Known Gaps
- Does not define desktop multi-pane IDE workflows or print layouts.
