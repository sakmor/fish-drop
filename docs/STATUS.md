# Fish Drop Status

Updated: 2026-08-04

## Current

- The formal product name is Fish Drop and the stable slug is `fish-drop`;
  production, runtime assets, and art-library paths use the same name.
- The first generated-art playable is complete under the only formal runtime,
  `client/`.
- The fixed design coordinate system is `720 x 1280` portrait.
- Mobile portrait now uses `visualViewport`-aware cover scaling with safe-area
  offsets; desktop retains complete centered contain scaling.
- Resize, browser-toolbar, orientation, focus, pageshow, and visible-viewport
  changes trigger settled layout recalculation.
- Essential intro and HUD elements use the computed safe-zone offsets while the
  generated ocean scene fills the available portrait viewport.
- The client uses 30 selected AI-generated raster assets and no SVG or
  program-drawn geometric game artwork.
- The formal loop includes cast, sink, required pull input, fish contact,
  depth-based elastic launch, opposite-moving fishbowl, scoring, continuous next
  cast, pause, resume, stack-based game over, and restart.
- Small fish score 20, large fish score 100, and six generated novelty catches
  score from 40 to 150.
- Matching fish fuse through the red → gold → blue → purple → puffer → angler
  progression, with chain fusions when the upgraded tier also matches.
- The generated monofilament line connects to the rotating hook's top ring.
- The upper line anchor is calibrated from the generated fisher sprite's exact
  rod-tip source coordinates instead of a hand-estimated stage offset.
- The line stays visible while the hook retracts smoothly from the water to a
  short hanging position below the rod tip before the next automatic cast.
- The dark blue fish alpha matte was repaired so its body is opaque while only
  its antialiased silhouette edge remains partially transparent.
- Scored catches remain fully visible inside a generated rounded glass
  fishbowl. It holds six objects; matching fish fuse to create space, and a full
  stack ends the game without an automatic clear.
- Hook contact now uses a size-scaled 52–70 pixel radius and the moving
  fishbowl scores across a narrower 116-pixel window.
- Chinese instructions and feedback are valid UTF-8 text.
- The current generated title-logo raster is temporary and will be replaced in
  a later branding pass; no new logo was generated during this rename.

## Verification

- `npm run check` passed formal runtime, asset-reference, generated-art,
  dependency, comment, source-syntax, input, and interruption checks.
- `npm run test` passed the gameplay state and behavior contract checks.
- `npm run build` produced and hash-verified the formal `dist/pages/` output.
- Browser playtesting passed at `573 x 1265` tall portrait using cover scaling;
  the stage filled the viewport at approximately `712 x 1265`, with horizontal
  crop represented by symmetric safe-zone offsets.
- A fresh browser run completed the required first action, airborne transition,
  sinking state, second pull action, fish contact, elastic launch, moving-fishbowl
  landing, and visible score increase from 0 to 20.
- Pause, resume, and restart-to-zero passed through their visible controls.
- Desktop layout passed at `1280 x 720`; the internal canvas remained
  `720 x 1280` and rendered centered at `405 x 720` without cropping.
- The mobile and desktop screenshots both kept the score plaque, pause button,
  fisher, transparent fishbowl, rod tip, bobber, hook, and thin line visible and
  aligned after scaling.
- Browser verification reported no console warnings or errors.
- Browser frame-by-frame verification kept the line visible across two
  consecutive recovery frames and the following airborne frame.
- The repaired dark blue fish rendered opaque against the detailed seabed.

## Known Limits

- Physical phone touch interaction is not yet verified.
- Page background interruption is implemented but only the visible pause and
  resume path was exercised in the current browser session.
- The first playable has generated event tones but no music or sourced audio
  assets.
- GitHub, Cloudflare, Looty, and CrazyGames remain outside scope.

## Next Work

- Boss playtest and feel tuning for sink speed, catch radius, launch depth, and
  fishbowl motion.
- Physical-phone portrait input and background-interruption verification.
- Add content or progression only after the core feel is approved.
