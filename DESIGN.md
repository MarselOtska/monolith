# MONOLITH design direction

## Direction contract
- THESIS: One scroll is one day in one house. The visitor watches a drawing become a building, then lives in it until dark.
- OWN-WORLD: The architect's sheet that turns into lime plaster, honed stone, oak and water.
- STORY: Draw (06:00) → Raise (09:00) → Roof (11:00) → Live (13:00) → Cook (17:00) → Rest (20:00) → Lamplight (21:30) → Commission.
- FIRST VIEWPORT: Warm white paper, the plan of Villa Théra drawn in bronze lines, the name set large. No photograph, no card.
- FORM: A single pinned full-screen 3D stage. Type sits on the stage edges. Archive and consultation follow as quiet paper pages.
- FINISH: Real scanned textures, baked ambient occlusion, soft sun, water that moves.

## Site
A sandy cove on Santorini. The house stands on dry ground above the waterline: track and dry-stone wall behind, scrub and boulders at the sides, terrace and pool toward the sea, a boardwalk down to the surf. Every exterior camera shows the house together with sand or shoreline, and the living room faces the water.

## Palette
| Token | Value | Use |
|---|---|---|
| limestone | #D9D4CA | rules, stone tint, surfaces |
| charcoal | #171717 | text, night ground |
| warm white | #F7F5F0 | paper, text at night |
| bronze | #94775B | drawing lines, build front, active state |
| bronze ink | #6F563F | bronze text on paper (4.5:1) |

The sky behind the stage is a gradient keyed to the hour; text flips to warm white after dusk.

## Type
Bodoni Moda (display, up to 9rem, italic for the second voice) and Manrope 500/700 (text 16px, notes 12px). Tabular figures for the clock.

## Grid
Equal side margins (`--pad`, 4.15vw, 16px minimum). Chapter text holds the lower left; the clock and controls hold the lower right. 8px spacing steps.

## Motion
- Scroll scrubs a Theatre.js sequence (camera, target, build height, roof, hour). Lenis smooths the input.
- Walls rise through a world-height shader front with a bronze edge.
- Finish changes wipe radially across the stone.
- Water and pool caustics move slowly and continuously.
- Reduced motion: the camera cuts between chapters; water holds still.

## Responsive
Below 760px: wider lens, pixel ratio capped at 1.25, 1024px shadows, text in the lower third, 44px targets.

## References studied (Inspo captures, principles only)
- kkaa.co.jp: the building fills the screen and the chrome nearly disappears.
- kononenkogroup.com/about: large serif set directly on the image.
- arcway.ai/about-us: the material itself is the hero.
- belmond.com: place first, one quiet action.
- big.dk: an archive that is only image, name and place.
- humahome.com: one italic phrase carries the second voice.
