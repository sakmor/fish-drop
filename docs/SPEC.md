# Fish Drop Product Specification

Updated: 2026-08-04

## Product

- Product name: Fish Drop
- Stable slug: `fish-drop`
- Type: continuous single-player physics fishing game
- Platform: standalone portrait H5 browser game
- Formal client: `client/index.html`
- Design coordinates: `720 x 1280`
- Primary device: portrait mobile
- Secondary device: desktop browser with a centered proportional game surface
- Mobile portrait uses full-viewport cover scaling with computed safe zones.
- Desktop uses centered contain scaling so the complete board remains visible.
- Phone landscape replaces gameplay with the portrait-orientation prompt.
- Browser toolbar, visual viewport, resize, focus, page restore, and orientation
  changes trigger delayed layout settlement so the stage does not jump or use
  stale dimensions.

## Gameplay Contract

The first screen shows an illustrated ocean, title, generated-art instruction
panel, and the complete cast and pull explanation.

The primary action is tapping or clicking anywhere on the game surface:

1. The first action casts the hook into an airborne arc.
2. The hook enters the water and sinks through moving fish.
3. A second action while sinking is required to pull the hook back.
4. A fish touched by the returning hook becomes attached.
5. Reaching the surface converts the pull depth into an elastic launch.
6. A launched catch scores only when it descends into the moving fishbowl.

Small fish score 20 points, large fish score 100 points, and six generated
novelty catches score from 40 to 150 points. Matching fish in the fishbowl
fuse into the next fish tier (red → gold → blue → purple → puffer → angler),
with chain fusions allowed when the upgraded fish also has a match. Novelty
catches do not fuse. Pull depth changes launch height and horizontal error.
Catch size changes gravity. The fishbowl moves opposite the fisher, so timing
and depth affect the narrower landing window.

After a pull, the hook automatically starts the next airborne and sinking cycle.
The player must still perform the second pull action on every cycle. The loop
continues until the fishbowl stack reaches six objects; the game then ends and
shows the final score. There is no gameplay timer and the fishbowl is not
automatically emptied.

## Feedback and Interruption

- The initial action clears the instruction screen and casts the hook.
- The sinking state displays a visible pull prompt.
- Invalid airborne or pulling actions display a short state explanation.
- Fish contact shows an impact effect and catch message.
- Launch shows a water splash and elastic swoosh.
- Fishbowl landing shows score sparkles, removes the catch, and updates the score.
- Scored catches remain fully visible inside a rounded transparent fishbowl.
- The fishbowl holds six visible objects. A matching fish removes the pair and
  inserts its upgraded fish, reducing the stack by one and creating space for
  continued play. When a catch leaves the stack at six objects, the game ends
  instead of clearing the fishbowl.
- The hook proximity window scales from 52 to 70 pixels by catch size, while
  the moving fishbowl uses a narrower 116-pixel scoring window.
- The bobber sits at the exact fishing-line and water-surface intersection.
- Missed fish return to the water and rejoin the swimming population.
- The pause button freezes the active state.
- Page background interruption pauses the game and requires a deliberate resume.
- The game-over screen shows the final score and offers a restart.
- Restart clears the score, entities, effects, and active attempt.

## Runtime States

Game states are loading, ready, airborne, sinking, pulling, recovering, paused,
and gameover. Fish states are swimming, hooked, and flying.

## Visual Direction

The approved direction is original early-2000s Flash-game cartoon art with bold
dark outlines, chunky silhouettes, saturated tropical colors, and playful fish
expressions. The reference image guides mood only and is not copied.

All scene, character, fish, novelty-catch, equipment, fishing-line,
interface-panel, button, fishbowl, and effect art is AI-generated raster
imagery. Canvas code uses image placement, transforms, animation, and collision
only; it does not draw geometric game artwork or use SVG assets. Dynamic score
and instruction copy remain browser-rendered text for readability and
accessibility.

## Asset Boundary

Raw generations, references, chroma-key processing, and selected development
masters live under:

```text
D:\Studio\Project_Art\Project-Games\fish-drop\
```

The formal client contains 30 selected runtime assets across backgrounds,
characters, items, UI, and effects. `06_exports` remains empty until boss
explicitly declares the game complete.

## Scope

The only runtime is under `client/`. The product has no persistence, backend,
accounts, wallet, Looty, CrazyGames, cloud deployment, or external runtime
asset dependency.
