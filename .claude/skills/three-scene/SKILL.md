---
name: three-scene
description: Change the home page's full-screen 3D layer stack (three.js with React Three Fiber, bloom, scroll-driven story) or add another WebGL scene to the site, without hurting load time, legibility or accessibility. Use when editing anything in src/components/stack, the layer data in src/content/layers.ts, or when adding 3D, WebGL or canvas animation to a page.
---

# 3D scenes

The home page opens with a full-screen, dark 3D model of an app's four layers. While the visitor scrolls through the story beside it, the stack pins to the screen, explodes, slowly orbits and lights up the layer being described. It is the site's signature, so it has to look sharp, stay legible and never block the page.

## How it is built

| File | Role |
|---|---|
| `src/content/layers.ts` | The four layers: name, description, tech, colors. One source for the scene, the story text, the SVG and the swatches. |
| `src/components/stack/HeroStory.tsx` | Server component. The hero text and the four story panels, marked with `data-step` and `data-layer`, passed as children to `HeroStage`. |
| `src/components/stack/HeroStage.tsx` | Client component. The section with the sticky full-screen stage and the gradients over it. The SVG drawing paints first; the WebGL scene mounts when `useSceneTier()` allows it and fades in over the drawing once its shaders are compiled. The active layer comes from an IntersectionObserver on the `data-step` panels and also highlights the SVG. |
| `src/components/stack/StackScene.tsx` | The WebGL scene: perspective camera framed per breakpoint by `framing()`, room environment lighting, edges, data packets, grid floor, and in the dark scheme at `full` quality an UnrealBloom pass. `quality` is `full` or `lite`. `PALETTES` holds the scene's own colors that differ between the light and dark schemes; the background is read from the page's CSS. Client only. |
| `src/lib/scene-tier.ts`, `use-scene-tier.ts`, `schedule.ts` | Which tier a visit gets (`full`, `lite`, `static`) and when WebGL may start: after load, at the first interaction, in a background task. |
| `src/components/stack/geometry.ts` | Plate size and stacking order, plus the isometric projection used by the SVG. |
| `src/components/stack/StackDiagram.tsx` | Server-rendered SVG of the plates: the WebGL fallback and the small glyph on project cards. |

## Rules

1. **Only what is meant to glow is brighter than white.** The bloom threshold is 1.0, so a color glows only when built with `glow(color, strength)` (edges, rings, packets, the icosahedron). Keep lit surfaces under the threshold: lights and `envMapIntensity` are deliberately low. After any change to lights or materials, take a screenshot and check that no plate turns into a white blur.
2. **Text stays legible.** On wide screens `framing()` shifts the stack into the right 56 % of the screen; on narrow ones it sits in the top 44 % and the hero text starts at half the screen height. The gradients in `HeroStage` darken the scene behind the text. Check 390, 1024, 1440 and 1920 px wide.
3. **three.js stays off the critical path, and off the page until it is used.** `StackScene` is loaded with `next/dynamic` and `ssr: false`, and only renders once `runAfterFirstInteraction` fires: after the load event, at the first pointer, touch, wheel, scroll or key event, in a `scheduler.postTask` background task. Idle alone is not enough: a lab audit counts long tasks until five quiet seconds, so WebGL started at idle still ruins Total Blocking Time. Never import `three` or `@react-three/*` from a server component or from code the first paint needs. `@react-three/drei` was removed on purpose; import single helpers from `three/examples/jsm` instead.
4. **Per-frame state never goes through React.** Scroll progress lives in a ref and is read inside `useFrame`. React state changes only when the active layer changes.
5. **Do not render when nobody is watching.** `frameloop` is `"never"` while the hero section is off screen, and until `Warmup` has compiled the shaders with `compileAsync`, so the first frame never compiles them in one long task.
6. **Mutate three.js objects inside `useFrame` callbacks or `useMemo`.** The `react-hooks/immutability` lint rule rejects changing a value returned by `useThree` inside an effect.
7. **Accessibility.** The canvas wrapper is `role="img"` with a Polish `aria-label`; the hero and the four layer descriptions are real text in the DOM, in reading order.
8. **Both color schemes.** `HeroStage` passes the rendered scheme from `useScheme()`. A scheme change rebuilds the scene under a new `PaletteContext` key; the intro start lives outside React so it does not replay. Put any new color in both `PALETTES` entries and keep light-scheme strengths at 1 (there is no bloom there). The scene background and fog take the body's computed background color, so they follow `--light-background` and `--dark-background` without a copy.
9. **Keep the hero text on the server.** Text and links belong in `HeroStory`; put only what needs the browser (refs, observers, the canvas) in `HeroStage`.
10. **Give each device the tier it can carry.** `detectSceneTier()` returns `static` for Save-Data, `prefers-reduced-data`, two or fewer cores or 2 GB of memory; `lite` for four or fewer cores, 4 GB, screens under 48rem or a coarse pointer; `full` otherwise. `lite` drops the clear coat and bloom and caps the pixel ratio at 1.5, but keeps the environment lighting, without which the plates turn dull. The WebGL context asks for `failIfMajorPerformanceCaveat`, so software rendering (no GPU, blocklisted drivers, lab audits) gets the SVG; the context is created in the `gl` callback so that a refusal reaches `onUnsupported` instead of an unhandled rejection inside R3F. `prefers-reduced-motion: reduce` always means `static`, followed live: the SVG highlights the active layer instead of animating.

## Check a change

1. `npx tsc --noEmit`, `npm run lint`, and the Prettier check from CLAUDE.md.
2. `npx next build`, then the `site-audit` skill. The home route should stay near 150 kB of JS (gzip); a jump of about 300 kB means three.js ended up in the initial bundle.
3. Serve the site and use the `chrome-devtools-mcp` tools. Only one `next dev` can run per project (Next 16 locks `.next/dev`), so reuse a running one or use `next start -p <port>` on a build.
   - At 1920x1080: after load there is no `canvas`, only the SVG. Dispatch a `pointermove` on `window`; a `canvas` appears, the SVG fades to opacity 0 within a few seconds, and the console has no errors. Screenshot the hero, then scroll the second story panel to the middle of the screen and screenshot again: the stack is exploded, "Interfejs" is lifted and bright, the rest is dimmed.
   - Repeat in the other scheme: emulate `colorScheme` light and dark, and click the header toggle once to check that the scene rebuilds in the new palette without replaying the intro. In dev builds on Windows, ANGLE may log shader precision warnings; production builds turn shader checks off.
   - At 390x844 with touch (the `lite` tier): the stack sits above the hero text without overlapping it, story cards are readable, and `scrollWidth` equals 390.
   - Fallbacks: with `prefersReducedMotion: reduce` the canvas goes away and the SVG highlights the active layer. With an `initScript` that makes `getContext` return null when `failIfMajorPerformanceCaveat` is set, the SVG stays and the console stays clean.
   - Performance: run `npx lighthouse@12 <url> --only-categories=performance` (mobile by default) three times; Total Blocking Time should stay under 100 ms.
4. Run the `visual-compare` skill against `main` to list everything the change touched.
