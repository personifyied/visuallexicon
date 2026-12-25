---
name: Cyberpunk / Neon Arcade CRT
category: games
version: 2.0.0
colors:
  void-base: "#080415"
  hot-magenta: "#FF007F"
  electric-cyan: "#00F0FF"
  spark-gold: "#FFB800"
game-feel:
  hitstop-frames: "3-5"
---

# DESIGN.md — Cyberpunk / Neon Arcade CRT Game Archetype

## 1. Visual Theme & Atmosphere
High-contrast rain-slicked arcade action wrapped in subtle CRT scanlines, phosphor bloom, electric rim lighting (`{colors.hot-magenta}`, `{colors.electric-cyan}`), and punchy impact frames.

## 2. Rendering & Game Feel (Godot 4)
- **Post-Processing:** CRT barrel distortion, horizontal scanline mask, phosphor bloom, radial chromatic aberration on hit.
- **Impact Juice:** `{game-feel.hitstop-frames}` frame hitstop (`Engine.time_scale`), trauma-based screen shake, directional spark bursts in `{colors.spark-gold}`.
- **Readability:** High-contrast Fresnel rim shader separating fighters from `{colors.void-base}` streets.

## 3. Checkable Anti-Slop Constraints
- [ ] No calm pastel fills or flat daylight ambient lighting.
- [ ] Never drop silhouette readability behind excessive bloom.

## 4. Known Gaps
- Does not define long-form dialogue typography or daytime environment palettes.
