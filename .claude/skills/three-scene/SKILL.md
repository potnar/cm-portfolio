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
| `src/components/stack/HeroStage.tsx` | Client component. The section with the sticky full-screen canvas and the gradients over it; the active layer from an IntersectionObserver on the `data-step` panels, pause off screen, SVG fallback when WebGL fails. Scroll progress, reduced motion and on-screen state come from hooks in `src/lib`. |
| `src/components/stack/StackScene.tsx` | The WebGL scene: perspective camera framed per breakpoint by `framing()`, room environment lighting, edges, data packets, grid floor, and in the dark scheme an UnrealBloom pass on screens from 768 px. `PALETTES` holds the scene's own colors that differ between the light and dark schemes; the background is read from the page's CSS. Client only. |
| `src/components/stack/geometry.ts` | Plate size and stacking order, plus the isometric projection used by the SVG. |
| `src/components/stack/StackDiagram.tsx` | Server-rendered SVG of the plates: the WebGL fallback and the small glyph on project cards. |

## Rules

1. **Only what is meant to glow is brighter than white.** The bloom threshold is 1.0, so a color glows only when built with `glow(color, strength)` (edges, rings, packets, the icosahedron). Keep lit surfaces under the threshold: lights and `envMapIntensity` are deliberately low. After any change to lights or materials, take a screenshot and check that no plate turns into a white blur.
2. **Text stays legible.** On wide screens `framing()` shifts the stack into the right 56 % of the screen; on narrow ones it sits in the top 44 % and the hero text starts at half the screen height. The gradients in `HeroStage` darken the scene behind the text. Check 390, 1024, 1440 and 1920 px wide.
3. **three.js stays off the critical path.** `StackScene` is loaded with `next/dynamic` and `ssr: false`. Never import `three` or `@react-three/*` from a server component or from code the first paint needs. `@react-three/drei` was removed on purpose; import single helpers from `three/examples/jsm` instead.
4. **Per-frame state never goes through React.** Scroll progress lives in a ref and is read inside `useFrame`. React state changes only when the active layer changes.
5. **Do not render when nobody is watching.** `frameloop` is `"never"` while the hero section is off screen. With `prefers-reduced-motion: reduce` it is `"demand"`: no intro, no orbit, no packets, and changes snap into place.
6. **Mutate three.js objects inside `useFrame` callbacks or `useMemo`.** The `react-hooks/immutability` lint rule rejects changing a value returned by `useThree` inside an effect.
7. **Accessibility.** The canvas wrapper is `role="img"` with a Polish `aria-label`; the hero and the four layer descriptions are real text in the DOM, in reading order.
8. **Both color schemes.** `HeroStage` passes the rendered scheme from `useScheme()`. A scheme change rebuilds the scene under a new `PaletteContext` key; the intro start lives outside React so it does not replay. Put any new color in both `PALETTES` entries and keep light-scheme strengths at 1 (there is no bloom there). The scene background and fog take the body's computed background color, so they follow `--light-background` and `--dark-background` without a copy.
9. **Keep the hero text on the server.** Text and links belong in `HeroStory`; put only what needs the browser (refs, observers, the canvas) in `HeroStage`.

## Check a change

1. `npx tsc --noEmit`, `npm run lint`, and the Prettier check from CLAUDE.md.
2. `npx next build`, then the `site-audit` skill. The home route should stay near 150 kB of JS (gzip); a jump of about 300 kB means three.js ended up in the initial bundle.
3. Serve the site and use the `chrome-devtools-mcp` tools. Only one `next dev` can run per project (Next 16 locks `.next/dev`), so reuse a running one or use `next start -p <port>` on a build.
   - At 1920x1080: wait 4 s after load; one `canvas` exists and the console has no errors. Screenshot the hero, then scroll the second story panel to the middle of the screen and screenshot again: the stack is exploded, "Interfejs" is lifted and bright, the rest is dimmed.
   - Repeat in the other scheme: emulate `colorScheme` light and dark, and click the header toggle once to check that the scene rebuilds in the new palette without replaying the intro. In dev builds on Windows, ANGLE may log shader precision warnings; production builds turn shader checks off.
   - At 390x844 with touch: the stack sits above the hero text without overlapping it, story cards are readable, and `scrollWidth` equals 390.
4. Run the `visual-compare` skill against `main` to list everything the change touched.
