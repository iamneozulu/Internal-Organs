# Internal Organs — Connected Systems Explorer

An interactive 3D diagram of the human body's internal organs. Each organ is a
selectable object with a description of what it does. Switch an organ off and a
physiologically motivated failure cascade plays out: blood flow slows, dependent
organs degrade, and the timeline shows what fails next and on what real-world
timescale.

Built with [three.js](https://threejs.org/) and [Vite](https://vite.dev/). No UI
framework and no lighting-dependent shading. The look is an 8-bit hospital
monitor: flat diagrammatic organs, chunky pixel type (Silkscreen), hard shadows,
green/orange/red status colours and a subtle CRT grid.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static build in dist/
npm run preview    # serve the production build
npm test           # domain tests (Node's built-in test runner)
```

---

## What you can do

- **Orbit / zoom / pan** the body with the mouse, trackpad or touch.
- **Splay** the organs open from the top bar. Rotation locks to a front view
  (pan and wheel zoom stay active) and every blood circuit stretches with its
  organ, so the flow between connected organs is easy to read.
- **Select** an organ from the left list, a floating label, a failure chip, or by
  clicking its mesh. The camera focuses on it and the right panel explains its
  responsibilities.
- **Take an organ offline** with the power button in the list or the detail card.
  The view auto-splays, its blood flow stops, and failure chips appear above
  every affected organ — vital organs get a heavier chip. Chips are selectable
  and the detail card gains a per-organ failure timeline.
- **Scrub the playback** with the simple transport: pause/play and drag the
  progress track. A clinical clock in the stage shows how much *real* time has
  passed (seconds, minutes, hours, days) while the animation runs compressed.
- **Follow the outcome** as it develops. A large clinical overlay flashes
  `COMPENSATING`, `CRITICAL`, `UNCONSCIOUS`, `CARDIAC ARREST` or `DEAD` only
  when the cascade actually reaches that state; it disappears on restore. Its
  `×` button dismisses the current card, which returns at the next state change.
- **Restore all** organs at any time: the cascade resets and the view returns to
  the compact body.
- Toggle **Labels** and the line-art **Body** from the top bar.
- On narrow screens the top-bar actions collapse into a burger menu and the
  organ list and detail card become slide-over drawers with large touch
  targets. Orbit, pan, pinch-zoom and chip selection all work by touch.

Demo routes:

```
/?off=heart
/?off=lungs,kidneys
```

Any comma-separated organ ids work. The URL starts the cascade automatically —
and therefore the splayed view.

---

## Architecture

```
index.html                  DOM shell (top bar, panels, stage, boot overlay)
src/
  main.js                   composition root: creates everything and wires events
  styles.css                8-bit hospital theme, layout, responsive drawers
  theme.js                  base palette + condition ambience, CSS custom properties
  state.js                  tiny immutable observable store

  scene/
    renderer.js             WebGL renderer, scene, resize handling
    camera.js               orbit + splay camera modes, damped focus
    loop.js                 single requestAnimationFrame loop
    body-frame.js           optional body.glb outline + procedural fallback

  anatomy/
    organs.data.js          pure organ registry (id, position, splay, copy, placeholder)
    placeholders.js         faceted low-poly primitives + EdgesGeometry outlines
    materials.js            flat fill and edge materials
    states.js               severity tinting, dimming, hover/selection emphasis
    normalize.js            centre/scale a loaded model, convert to unlit materials
    resolve.js              optional GLB/GLTF discovery and loading
    index.js                owns all organ entries, splay animation, halos, picking

  blood/
    vessels.data.js         pure circuit data: closed loops through perfused organs
    curve-lut.js            bakes compact + splayed position/colour textures
    vessel-mesh.js          tube that morphs between compact and splayed curves
    particles.js            GPU points, comet trails, cross-faded splay layout
    shaders/
      particles.vert.glsl   mixes the two baked paths with uSplay
      particles.frag.glsl   hard-edged square pixel sprites

  simulation/
    severity.js             none < mild < moderate < severe < critical < failed
    engine.js               forward-chaining cascade resolver + stateAt snapshot
    playback.js             compressed presentation timeline
    clinical.js             real-world timing lookup + clinical clock formatting
    outcome.js              pure clinical-state classifier (stable → dead)
    cascade/
      index.js              combines edge sets, names every body system
      vital.js              brain, heart, lungs, kidneys, liver physiology
      digestive.js          stomach, gut, pancreas, spleen, bladder, thyroid, etc.

  ui/
    organ-list.js           grouped list, state dots, power buttons
    info-card.js            organ copy, per-organ failure timeline, cascade mount
    cascade-panel.js        ordered, progressively revealed event timeline
    playback-bar.js         play/pause + scrubber + elapsed seconds
    clinical-clock.js       real-world elapsed time HUD
    organ-labels.js         DOM labels projected from 3D anchors
    organ-markers.js        failure chips projected above affected organs
    outcome-overlay.js      state-change-only clinical outcome overlay
    legend.js               oxygenated/deoxygenated legend
    status.js               status labels and overall body summary

  util/
    dom.js, math.js         small shared helpers
    model-loader.js         shared GLTF discovery + loading
    splay.js                pure exploded-view helpers (no imports)
public/
  fonts/                    bundled Silkscreen woff2 + OFL licence
  models/
    README.md               drop-in folder for authored <id>.glb / .gltf assets
    body.glb                optional body outline (fitted to 1.74 m)
test/
  severity.test.js
  engine.test.js
  playback.test.js
  clinical.test.js
  outcome.test.js
  splay.test.js
  architecture.test.js
```

Import direction is one-way:

```
main → (scene, anatomy, blood, simulation, ui)
ui   → (data, simulation, util)
blood, anatomy, scene → theme, util, three
simulation → simulation only (pure, no DOM, no three)
*.data.js → no imports at all
```

`simulation/` is deliberately DOM-free and deterministic. It can be imported by
Node tests, a future worker, or a different UI without changes.

---

## The three data contracts

### 1. Organs — `src/anatomy/organs.data.js`

Pure data, no imports. Each entry drives geometry, placement, copy and state:

```js
{
  id: 'heart',
  name: 'Heart',
  vital: true,
  position: [0.035, 1.205, 0.055], // metres, patient-left = +x, front = +z
  splayPosition: [0.12, 1.29, 0.18], // absolute centre at full splay
  targetHeight: 0.13,              // height a loaded GLB is normalised to
  summary: 'A double pump…',
  responsibilities: ['Maintains cardiac output…', …],
  supports: ['Circulation', 'Perfusion', 'Blood pressure'],
  bloodSupply: 'Coronary arteries',
  fill: 0xb8495a,
  placeholder: {
    parts: [
      { shape: 'capsule', radius: 0.04, length: 0.052, rotation: [0.25, 0, -0.35] },
      { shape: 'sphere', radius: 0.032, offset: [0.032, 0.028, -0.006] },
    ],
  },
}
```

Supported placeholder shapes: `sphere`, `capsule`, `cylinder`, `box`, `torus`,
`tetra`. Each part accepts `offset`, `rotation` and `scale`. Geometry is built
with deliberately small facet counts and per-face brightness variation for the
low-poly 8-bit look.

`splayPosition` is where the organ sits in the exploded view; the offset is
derived from `position`. A legacy `splay` offset is still accepted, and an organ
with neither falls back to a radial offset from the body centre, so new organs
separate without extra authoring.

### 2. Blood circuits — `src/blood/vessels.data.js`

One closed `CatmullRomCurve3` per circuit. Points start inside the heart, travel
out through the organ, and return to the heart, so the wrap seam is hidden.

```js
{
  id: 'liver',
  organId: 'liver',
  kind: 'systemic', // or 'pulmonary' (colours inverted)
  swap: 0.54,       // curve position of the capillary colour change
  radius: 0.0055,
  particles: 190,
  points: [[0.035, 1.21, 0.08], …],
}
```

Each circuit bakes its curve into two sets of 1D float textures — compact and
splayed world positions plus colour — so the entire particle system only needs a
few uniform updates per frame. The `uSplay` uniform mixes the two position
textures while the vessel tube morphs between the same curves, keeping veins
attached as organs separate. Particles use additive blended square pixel sprites
with three-point comet trails. Colour follows the curve: red oxygenated outbound,
purple capillary transition, blue deoxygenated return. Pulmonary loops invert
that.

`organFlow[organId]` (0–1) scales speed per organ, `baseFlow` comes from
systemic perfusion, and `oxygenation` desaturates every loop when gas exchange
fails.

### 3. Cascade edges — `src/simulation/cascade/*.js`

An edge is a declarative claim: *when all of these severity conditions are true,
this target reaches this severity, `after` compressed seconds later.*

```js
{
  id: 'perfusion-brain-critical',
  when: [{ system: 'perfusion', atLeast: 'failed' }],
  after: 1.2,
  effect: { organ: 'brain', set: 'critical' },
  message: 'Cerebral perfusion falls below the consciousness threshold.',
  real: '~6–10 s',
}
```

- Severity is a monotonic lattice: `none < mild < moderate < severe < critical < failed`.
- `engine.js` starts with every manually disabled organ as `failed` at `t = 0`,
  then forward-chains. A min-heap resolves the earliest time each fact becomes
  true, so parallel cascades are deterministic and independent of edge order.
- Every event keeps its clinical timescale in `real`. The timeline and failure
  chips show that copy; a separate clinical clock maps the compressed playback
  position back onto real elapsed time (seconds → minutes → hours → days).
- `stateAt(events, time)` is a pure snapshot used every frame by the renderer
  and the UI.
- `presentEvents` rescales the resolved cascade so every demonstration lasts
  roughly **20–30 seconds**, preserving relative spacing. This is why the
  progress bar says `+12.4s` while the clinical clock says `2 hours elapsed`.

`validateCascade` checks unknown organs/systems, invalid severities, duplicate
edge ids, and conditions without a target. The test suite runs it over the real
edge set on every `npm test`.

Adding a body system is one entry in `SYSTEMS`; adding an organ consequence is
one edge object in `vital.js` or `digestive.js`.

---

## Adding custom 3D models

Drop files into `public/models/` named after the organ id:

```
public/models/brain.glb
public/models/heart.glb
```

The loader tries `<id>.glb`, then `<id>.gltf`, with an HTTP `HEAD` check so a
missing file silently leaves the placeholder in place. You can also set an
explicit path on an organ:

```js
{ id: 'heart', model: 'models/anatomy/heart-v2.glb', … }
```

When a model is found:

1. its bounding box centre is moved to the organ origin;
2. its height is scaled to `targetHeight`;
3. `rotation` and `offset` from the organ definition are applied;
4. materials are converted to flat `MeshBasicMaterial`, preserving maps, vertex
   colours, opacity and side — but not lighting.

If an authored asset genuinely needs standard/PBR lighting, opt out per organ:

```js
{ id: 'heart', lighting: 'standard', … }
```

The scene already contains a hemisphere and key light for those opt-in assets;
everything else ignores lighting entirely.

### Body outline — `public/models/body.glb`

A single optional body asset replaces the procedural silhouette:

```
public/models/body.glb
```

The body contract is intentionally simple: one static, low-poly mesh in a wide
T-pose, feet on the floor and centred on the origin. The loader fits it to
1.74 m, bakes every mesh transform into its edge lines, and draws only those
edges behind the organs. The outline is tinted by the condition theme and fades
almost away in splay so the spread organs and blood remain readable. It is
context only — never selectable. A missing or invalid file leaves the
procedural figure in place.

---

## Cascade design

A few representative chains:

- **Heart off** → perfusion failed → brain critical → consciousness and
  ventilation lost → lungs critical → oxygenation critical → heart critical →
  asystole → circulation failed.
- **Lungs off** → oxygenation severe → brain and heart hypoxia → arrhythmia →
  cardiac arrest, with CO₂ retention and acidosis in parallel.
- **Kidneys off** → filtration failed → toxin, electrolyte and fluid retention
  → encephalopathy, hyperkalaemia, pulmonary oedema, acidosis.
- **Liver off** → detox, coagulation and glucose failure → encephalopathy,
  bleeding risk, hypoglycaemia, hepatorenal stress.
- **Supporting organs** contribute smaller loops: stomach/gut → absorption and
  nutrition; pancreas → digestion and glucose; spleen → immunity; bladder →
  urine storage and back-pressure; thyroid → metabolism; adrenals → stress
  response and perfusion.

Timings and mechanisms are simplified for demonstration. This is an educational
visualisation, not a clinical model or medical device.

---

## Testing and verification

```bash
npm test
```

The 44 domain tests cover:

- severity lattice ordering and clamping;
- cascade validation over the real edge set;
- ordering, monotonicity and finite durations for every organ's cascade;
- deterministic output for the same inputs;
- `stateAt` reveal semantics;
- presentation scaling and playback completion;
- clinical timing lookup, clock interpolation and human formatting;
- outcome classification, including heart/brain death and non-fatal digestive
  failures;
- splay offsets, splay-position derivation, portrait camera distance,
  interpolation and heart→organ loop weighting;
- the architecture rules: import-free `*.data.js`, a DOM-free `simulation/`,
  and an ESM package with the expected scripts.

The app is verified in headless Chromium with SwiftShader at desktop
(1440×900), tablet (768×1024), small mobile (320×568), mobile (390×844) and
landscape (844×390) sizes, including `?off=` routes, camera focusing,
splay/compact transitions, failure chips and overflow, clinical clock, outcome
sequencing, drawer/burger flow, label/body toggles, touch pan and pinch, and
`prefers-reduced-motion`.

---

## Design notes and limits

- **Flat by design.** `MeshBasicMaterial` plus edge lines keeps the diagram
  readable and avoids lighting inconsistencies. No bloom or postprocessing in
  this version.
- **Placeholders are intentional.** Every organ has a low-poly primitive
  stand-in so the system works before art exists. Fewer facets and per-face
  tone variation sell the 8-bit look without textures.
- **Exploded view.** Splay offsets are authored per organ and animated with a
  damped amount. The camera keeps pan and zoom but locks rotation; the blood
  LUTs and vessel tubes cross-fade to matching splayed curves.
- **Failure chips are DOM.** They are projected from organ anchors, stacked to
  avoid overlap, selectable, and heavier for vital organs. Affected organs
  suppress their regular label so the stage stays readable.
- **GPU particles.** One `Points` object per circuit, with baked position and
  colour textures; motion is a uniform update, not per-particle CPU work.
- **Labels are DOM.** They are projected from 3D anchors each frame, which
  keeps text crisp and makes them accessible buttons. Supporting organs only
  show a label when selected, hovered, offline or impaired.
- **Playback is compressed.** Clinical timescales are preserved in the event
  copy and the clinical clock; the animation is a 20–30 second demonstration.
- **Pixel type and CRT hints.** Silkscreen is bundled locally (SIL OFL, see
  `public/fonts/`), and the scanline overlay is disabled under
  `prefers-reduced-motion`.
- **No persistence.** Reloading resets the body. `?off=` is the only URL state.
