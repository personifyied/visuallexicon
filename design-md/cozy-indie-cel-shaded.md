---
name: Cozy Indie / Cel-Shaded
category: games
version: 2.0.0
colors:
  golden-highlight: "#FFF0C2"
  warm-sun: "#E88A35"
  cool-shadow: "#3A6073"
  foliage-accent: "#73C8A9"
rendering:
  light-bands: 2
  outline: "inverted-hull"
game-feel:
  coyote-time-ms: 120
  hitstop-frames: 3
---

# DESIGN.md — Cozy Indie / Cel-Shaded Game Archetype

## 1. Visual Theme & Atmosphere
Warm, inviting stylized game world combining 2-band step-function toon lighting, crisp silhouette outlines, golden-hour volumetric shafts (`{colors.golden-highlight}` / `{colors.warm-sun}`), and juicy motion.

## 2. Rendering & Game Feel (Godot 4)
- **Cel-Shader:** `{rendering.light-bands}` discrete light bands + `{rendering.outline}` silhouette outline.
- **Rim Lighting:** Warm Fresnel edge highlight separating characters from cool background foliage (`{colors.cool-shadow}`).
- **Juice:** Dynamic squash & stretch on jump/land, `{game-feel.coyote-time-ms}ms` coyote time, follow-through on capes/hair, soft dust particle bursts.
- **Depth:** Multi-layer `ParallaxBackground` (`0.15x`, `0.4x`, `0.75x`).

## 3. Checkable Anti-Slop Constraints
- [ ] No realistic PBR noise textures or desaturated horror palettes.
- [ ] No stiff linear movement without easing or anticipation.

## 4. Known Gaps
- Does not define inventory spreadsheet UI or dark dungeon lighting.
