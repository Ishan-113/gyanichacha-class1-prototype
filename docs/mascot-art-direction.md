# GyaniChacha Mascot Art Direction & Asset Specification

Status: interim v1 assets exist in code; production art is specified
below but **not yet produced**. Nothing here replaces the existing
GyaniChacha artwork, which remains the principal brand character and
is unchanged.

## Family rules (all five characters)

- One family: soft rounded proportions, chibi-like head-to-body ratio
  (head ≈ 45% of height), ink outline `#22304F` at consistent weight,
  flat colour with one soft shading step, rosy cheek accents.
- One face language: large white oval eyes with dark pupils and a
  single highlight, simple brow strokes, small mouth — expressions
  (happy, curious, thinking, explaining, celebrating, encouraging,
  surprised, idle) change eyes/brows/mouth only, never identity.
- Canvas: 240×240 viewBox for subject partners (existing code);
  production masters at 1024×1024 with 12% safe padding.
- Clear silhouettes at 64px small size; accessories limited to one
  subject cue per character.

## Characters

| Character | Subject | Silhouette cues | Palette | Accessory (one) |
| --- | --- | --- | --- | --- |
| GyaniChacha | Platform (existing, unchanged) | Salt-pepper hair, moustache, spectacles, kurta + Nehru waistcoat | Cream, navy, gold | Gold pen (existing) |
| Ganit Gajju | Mathematics | Baby elephant: big ears, trunk, tiny tusks | Blue `#5DA9D6/#2F7FB8`, warm yellow | “123” badge |
| Polly | English | Parrot: crest, layered wing, tail feathers | Green `#58B368`, teal, warm orange accents | Book with “A” |
| Tara | EVS | Tiger cub: round ears, stripes, tail | Orange `#F29B4A`, natural green | Explorer backpack + leaf |
| Moru | Hindi | Peacock chick: crest, feather fan | Peacock blue/teal, gold accents | Book with “अ” |

## Required production deliverables (not yet created)

For each subject partner (GyaniChacha already has production art):

1. Front view, three-quarter view, side view (1024×1024 PNG/SVG masters).
2. Expression sheet: happy, curious, thinking, explaining,
   celebrating, encouraging, surprised, idle.
3. Poses: idle, explaining (pointing/presenting), celebrating,
   encouraging (thumbs-up equivalent per species).
4. Grey-scale silhouette read at 64px; colour separation check.
5. Export slices: web SVG (current slot) + PNG @1x/@2x for print/share.

## Interim v1 (existing, working)

`src/components/character/SubjectMascot.tsx` draws all four partners
as original flat SVGs matching the family rules above, driven by the
`MascotMood` states. Accessory groups carry the `mascot-accessory`
class (CSS bob in celebrating/curious moods, reduced-motion safe).
Replace the internals of each character function with production
masters when commissioned — props, moods and integration stay stable.
Do not substitute stock art, emoji, or unrelated images.
