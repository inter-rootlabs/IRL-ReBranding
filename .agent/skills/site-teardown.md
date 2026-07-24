---
name: site-teardown
description: Reverse-engineers a reference website's source code (or scraped assets) into a structured feature teardown, so an agent can faithfully reproduce a specific effect — hero/intro animations, 3D model loaders (Three.js/R3F), GSAP timelines, scroll-triggered reveals, SVG/canvas mask reveals, WebGL shaders, custom cursors, page transitions — with the user's own assets. Use this whenever the user provides or points to a reference site's source/repo and wants to clone, match, or "get it working like theirs," especially for 3D intro animations, loading screens, or any interaction that "isn't working the same as the reference." Also use when the user has their own asset (GLB model, SVG mask, video, font) that needs to be wired into a cloned effect. Trigger on phrases like "teardown", "reverse engineer this site", "make mine work like theirs", "study the source of X", or a pasted URL/repo alongside "how do they do this".
---

# Site Teardown

A workflow for turning a reference website's source into a precise, implementable spec — then closing the gap between that spec and the user's own in-progress implementation.

This is NOT "look at the site and guess." It is a systematic read of the actual source (bundled JS, component tree, shaders, network requests, asset manifests) that produces a document detailed enough for an agent to rebuild the effect from scratch.

## When the user's own asset "isn't working the same"

This is the single most common reason this skill gets invoked: user has a reference site with an effect they like (often a 3D model intro/reveal), they've dropped in their own `.glb` / `.svg` / video, and it doesn't behave the same. Before diffing code, internalize this:

**The effect is very rarely "a mask baked into the 3D material." It is almost always a 2D overlay revealing a persistent, always-rendering WebGL canvas.** The most common bug is the user trying to apply their SVG as a shader/material effect *on* the model, when the reference site is actually using the SVG as a *screen-space clip/mask over the canvas element*, with the model rendering completely normally underneath, unaware any mask exists. See `references/reveal-patterns.md` for the full taxonomy — read it before diagnosing, don't guess from memory.

## Workflow

### Step 1 — Establish what you're tearing down

Confirm you have one of:
- Actual source (repo, downloaded bundle, `view-source`, browser devtools export) — this is required for a real teardown. Page text/markdown extraction (e.g. a fetched summary of visible copy) is NOT enough — you need JS/CSS/shader source.
- If the user says "here's the source" but only text content is available, tell them directly: ask for the repo, a saved "Save Page As, Webpage Complete," a HAR file, or devtools' "Save all as HAR/Sources" — and explain why (you need the JS bundles and any GLSL/shader strings, not the rendered text).
- The user's own asset(s) (glb, svg, images, fonts) and where their current attempt lives, if this is a match-the-reference task rather than pure documentation.

Ask at most one clarifying question if genuinely blocked (e.g., "do you have the repo, or just the live URL?"). Otherwise proceed with what's available and flag gaps in the output rather than stalling.

### Step 2 — Framework & stack fingerprint

Identify, from actual evidence in the source (not assumption):
- Framework (Next.js/Nuxt/Astro/vanilla) — look for `_next/`, `__NEXT_DATA__`, framework-specific chunk naming
- 3D stack: raw Three.js vs React Three Fiber (`@react-three/fiber`, `@react-three/drei`) vs Babylon/PlayCanvas — check imports and whether canvas is a React component or manually managed
- Animation libs: GSAP (+ ScrollTrigger/ScrollSmoother/SplitText plugins), Lenis/Locomotive smooth-scroll, Framer Motion, native CSS/WAAPI
- Asset pipeline: DRACO compression (`DRACOLoader`, `.drc` or draco-compressed `.glb` — check for `draco_decoder.wasm`/`.js` in network requests), KTX2/Basis textures (`KTX2Loader`, `.ktx2` files), Meshopt compression
- CMS/data layer if relevant (DatoCMS, Contentful, Sanity — usually irrelevant to the animation but note it)
- Canvas lifecycle: is the `<canvas>` mounted once at the app root and persisted across route changes (a "global canvas" pattern), or mounted/unmounted per page? This matters enormously for intro animations that need to survive navigation.

Record versions where visible (package.json, lockfile, or CDN URLs with version strings).

### Step 3 — Full feature inventory

Before deep-diving the one effect the user cares about, catalogue everything, briefly. This catches dependencies the user didn't know existed (e.g. the intro animation is gated behind a font-load promise, or the reveal timeline is driven by the same GSAP context as the scroll system). One row per feature:

| Feature | Where in source | Library/technique | Depends on |
|---|---|---|---|
| Loading/intro | ... | ... | ... |
| Hero 3D reveal | ... | ... | ... |
| Scroll reveals | ... | ... | ... |
| Cursor/mouse interaction | ... | ... | ... |
| Page/section transitions | ... | ... | ... |
| Menu/nav | ... | ... | ... |

### Step 4 — Deep dive on the target effect

For whichever feature the user actually cares about (usually the intro/3D reveal), trace and document, in order of execution:

1. **Entry trigger** — what kicks the sequence off (route mount, `DOMContentLoaded`, first paint, a "ready" promise)
2. **Asset loading** — loader classes used (`GLTFLoader` + `DRACOLoader`/`KTX2Loader` chain), whether a `THREE.LoadingManager` is shared across loaders, and exactly what drives any on-screen percentage (real `onProgress` byte counts vs a faked/eased tween — check both, real progress is often jerky and gets smoothed with a separate GSAP tween rather than shown raw)
3. **Scene/model setup** — camera type & starting transform, initial model transform/scale, materials used on the model (and whether those materials carry the reveal effect themselves, per the note in Step 0 above)
4. **The reveal mechanism itself** — identify which bucket from `references/reveal-patterns.md` applies: shader-based (uniform + mask texture, discard/alpha), material property tween (opacity/roughness/emissive), geometry-based (scale/morph/clip-plane), or **overlay-based** (DOM/CSS mask or clip-path over the canvas, SVG clipPath, or a second canvas composited on top). Quote the actual code path, don't infer from the visual result alone.
5. **Orchestration** — GSAP timeline (or equivalent) structure: what's staggered, what eases are used, what the timeline waits on (asset-ready promise, min-duration timer, both raced together), and what state change happens on completion (class toggle, React state, timeline label)
6. **Completion handoff** — what happens to the canvas/model after intro ends: does it move to a persistent idle state, hand off to scroll-driven camera moves, or get replaced entirely

### Step 5 — Gap analysis against the user's own attempt

If the user has their own implementation in progress:
- Confirm their asset pipeline matches in kind, not just result: is their `.glb` Draco-compressed (check file size — an uncompressed rune/prop model that "should" be a few hundred KB but is several MB is a strong signal); are they using the same loader chain
- Check whether they've correctly identified *which* bucket (Step 4.4) the reference uses, and are attempting the same one — this is the most common root cause when "it's not working the same"
- Compare timeline structure: are they racing load-complete against a minimum-duration timer the way the reference does, or just firing on load (causes a jarring instant reveal on fast connections, or a stuck loader on slow ones)
- Check completion handoff — a mask that "reveals" but then the model pops/snaps afterward usually means the completion handoff step is missing or mistimed

### Step 6 — Write the teardown doc

Produce `teardown.md` (or the filename the user wants) as a real file via `create_file`, not just chat output — this is meant to be handed to a coding agent as a working spec. Structure:

```markdown
# [Site name] — Teardown

## Stack
[Step 2 findings]

## Feature inventory
[Step 3 table]

## Deep dive: [target effect name]
[Step 4, in numbered order, with actual code excerpts/paths cited]

## Gap analysis vs current implementation
[Step 5, only if applicable]

## Reconstruction plan
Concrete, ordered steps to reproduce the effect with the user's own assets —
file-by-file or component-by-component, referencing their actual asset filenames
(e.g. rune.glb, rune-mask.svg) in place of the reference site's.
```

Keep code excerpts short and paraphrase surrounding logic in your own words — don't dump entire bundled/minified files into the teardown.

## After the teardown

Offer, don't assume: ask whether the user wants you to go straight into implementing the reconstruction plan against their actual project, or review the teardown doc first. If their project is in this environment, proceed to wire it in once they confirm.
