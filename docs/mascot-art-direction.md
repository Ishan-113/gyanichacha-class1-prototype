# GyaniChacha Mascot Art Direction & Asset Specification

Status (updated): **Interim upgraded SVG artwork is integrated in code**. Premium AI-generated/raster character masters were **attempted but not produced** in this environment because the available image-generation tool returned Invalid credential for all 5 mascot jobs. No fake “premium PNG” assets were added.

## Current in-app assets (actual)
- src/components/character/ChachaMascot.tsx — GyaniChacha (existing identity preserved; inline SVG).
- src/components/character/SubjectMascot.tsx — Ganit Gajju, Polly, Tara, Moru (upgraded original SVGs with richer shading, consistent family styling, and mood-driven expressions/pose cues).
- Moods supported in code: idle, happy, curious, 	hinking, explaining, encouraging, surprised, celebrating.
- CSS motion classes (reduced-motion safe): src/app/globals.css (.mascot-*).

## Remaining production-asset gap (required for true premium art)
Create production character art (transparent PNG/WebP or SVG masters) for all five characters in the same family:
1. **GyaniChacha** — friendly witty Indian teacher (main brand mascot).
2. **Ganit Gajju** — cute blue baby elephant (Mathematics).
3. **Polly** — colourful expressive parrot (English).
4. **Tara** — friendly tiger explorer (EVS).
5. **Moru** — beautiful friendly peacock (Hindi).

## Required deliverables per character
- Master: 1024x1024 transparent PNG (and optional SVG), 12% safe padding.
- Views: front (required), 3/4 (recommended), side (recommended).
- Expressions/poses (minimum): idle, happy, curious, thinking, explaining, encouraging, surprised, celebrating.
- Small-size readability check at 64px.
- Consistent lighting/materials/line language across all 5.
- Subject palette discipline:
  - Ganit Gajju: blue + warm yellow.
  - Polly: green/teal + warm orange accent.
  - Tara: orange + natural green.
  - Moru: peacock blue/teal + gold.

## Drop-in naming convention (for future integration)
Place files in public/assets/mascots/:
- gyanichacha-idle.png, gyanichacha-happy.png, ... (or gyanichacha.png as default)
- ganit-gajju-idle.png / ganit-gajju.png
- polly-idle.png / polly.png
- 	ara-idle.png / 	ara.png
- moru-idle.png / moru.png

When assets are available, update mascot components to prefer image assets by mood with SVG fallback (keep same props/API).

## Identity rules (must preserve)
- Same character family across all 5.
- GyaniChacha remains the platform guide; subject mascots are companions.
- No stock art, no emoji substitution, no unrelated mascot images.
- Do not claim premium raster artwork is complete until real assets exist in repo and render in UI.
