---
name: three-scene
description: Change the home page hero's WebGL terrain (plain three.js: a terraced island with a running route that draws itself, a runner and the season's weather) or add another WebGL scene to the site, without hurting load time, legibility or accessibility. Use when editing anything in src/components/hero, or when adding 3D, WebGL or canvas animation to a page.
---

# 3D scenes

The home page opens with an island of pastel, terraced hills beside the hero text. A running route draws itself across it in a few seconds, a runner pulses at its head, the island leans towards the pointer and the season's weather falls over it while the seasonal effects are on (snow in winter, blossom petals in spring; see `WEATHER`). It is the site's signature and the "Distance" direction's metaphor, so it has to look calm and sharp, stay legible and never block the page.

## How it is built

| File | Role |
|---|---|
| `src/components/home/Hero.tsx` | Server component. The hero text and buttons, with `HeroScene` placed beside them on wide screens and above them below lg. |
| `src/components/hero/HeroScene.tsx` | Client component. Paints an SVG drawing of the route first; when `useSceneTier()` allows it, imports `terrain-scene.ts`, starts it on a canvas and fades it in over the drawing after its first frame. Passes the rendered token colors (`readColors`), the season on show and whether it is on screen. |
| `src/components/hero/terrain-scene.ts` | The scene in plain three.js, no React: terrain from crossed waves, flat-shaded with one height band per face and alpha fading the island's edge, a `TubeGeometry` route drawn with `setDrawRange`, a runner, and falling `Points`. `QUALITY` holds the `full` and `lite` budgets. Exposes `setColors`, `setSeason`, `setRunning` and `dispose`. |
| `src/lib/scene-tier.ts`, `use-scene-tier.ts`, `schedule.ts` | Which tier a visit gets (`full`, `lite`, `static`) and when WebGL may start: after load, at the first interaction, in a background task. |

## Rules

1. **three.js stays off the critical path, and off the page until it is used.** `HeroScene` imports `terrain-scene.ts` with a dynamic `import()` only once `useSceneTier()` returns `full` or `lite`, which happens after the load event, at the first pointer, touch, wheel, scroll or key event, in a background task. A lab audit counts long tasks until five quiet seconds, so WebGL started at idle alone would still ruin Total Blocking Time. Never import `three` from a server component or from code the first paint needs.
2. **Colors come from the design tokens.** `readColors` resolves `background`, `foreground`, `surface`, `primary-hover`, `primary-bright`, `snow` and `petal` through a hidden probe, so `light-dark()` has already picked the scheme's value. A scheme change calls `setColors`; never hard-code a color in the scene.
3. **Text stays legible.** On wide screens the scene fills the hero from 40 % of its width to the right edge; below lg it sits above the text. The camera backs off on narrower frames (`distance` in `resize`) and the fog moves back with it, so the whole island always fits without fading. Check 390, 1024, 1440 and 1920 px wide.
4. **Per-frame work stays out of React.** The render loop lives in `terrain-scene.ts`; React only calls the scene's methods when the scheme, the season on show or visibility change. Allocate nothing per frame.
5. **Do not render when nobody is watching.** `setRunning(false)` stops the loop while the hero is off screen; it resumes where the route's draw-in left off.
6. **Accessibility.** The wrapper is `role="img"` with an English `aria-label`; the hero text is real text in the DOM. With `prefers-reduced-motion: reduce` the tier is `static`: the SVG shows the finished route and nothing moves.
7. **Give each device the tier it can carry.** `detectSceneTier()` returns `static` for Save-Data, `prefers-reduced-data`, two or fewer cores or 2 GB of memory; `lite` for four or fewer cores, 4 GB, screens under 48rem or a coarse pointer; `full` otherwise. `lite` uses a coarser terrain, fewer flakes, a shorter tube and a pixel ratio of 1.5. `createTerrainScene` asks for the WebGL2 context itself, with `failIfMajorPerformanceCaveat`, and passes it to `WebGLRenderer`. When the browser refuses (no GPU, a blocklisted driver, software rendering such as Microsoft Basic Render Driver), it throws `WebGLUnavailableError` without calling three.js, which would log a console error first, and `HeroScene` keeps the SVG quietly. Any other error is still logged.
8. **Free what you create.** `dispose()` must release every geometry, material, texture and the renderer, and remove the pointer listener.

## Check a change

1. `npx tsc --noEmit`, `npm run lint`, and the Prettier check from CLAUDE.md.
2. `npx next build`, then the `site-audit` skill. three.js must not appear in the home route's initial JS; it loads as a separate chunk after the first interaction.
3. Serve the site and use the `chrome-devtools-mcp` tools. Only one `next dev` can run per project (Next 16 locks `.next/dev`), so reuse a running one or use `next start -p <port>` on a build.
   - At 1440x900: after load the canvas is transparent and the SVG route draws itself. Dispatch a `pointermove` on `window`; within a few seconds the canvas reaches opacity 1, the route draws across the island, and the console has no errors.
   - Repeat in the other scheme, and click the header theme toggle once: the scene recolors without restarting.
   - Open the season picker in the header, switch between seasons and turn the effects off: the scene's weather changes and stops with the page's.
   - At 390x844 with touch (the `lite` tier): the island sits above the hero text, the buttons are reachable, and `scrollWidth` equals 390.
   - With `prefersReducedMotion: reduce` there is no canvas work and the SVG shows the finished route.
   - Performance: run `npx lighthouse@12 <url> --only-categories=performance` (mobile by default) three times; Total Blocking Time should stay under 100 ms.
4. Run the `visual-compare` skill against `main` to list everything the change touched.
