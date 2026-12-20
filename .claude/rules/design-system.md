---
paths:
  - "src/**/*.{ts,tsx,css}"
---

# Design system

The approved direction is "A: Warstwy" in its full-screen form: Schibsted Grotesk, a cobalt accent, full-width layouts, and a full-screen 3D model of an app's layers that explodes as the visitor scrolls. It has two color schemes: dark (near-black navy ground, white text, glowing cobalt) and light (cool paper ground, deep ink text). Tailwind CSS 4 is configured in CSS: every token lives in the `@theme` block of `src/app/globals.css`. There is no `tailwind.config` file.

- **Colors**: use the semantic tokens: `background`, `surface`, `surface-raised`, `foreground`, `muted`, `subtle`, `border`, `border-strong`, `primary` (button fills), `primary-hover`, `primary-bright` (accent text and lines; in the dark scheme plain `primary` is too dark for small text), `primary-soft`, and `band`, `band-foreground`, `band-muted`, `band-border` for the cobalt contact band at the bottom of every page. Do not add raw palette classes such as `text-zinc-400` or `bg-white/5`.
- **Light and dark**: each semantic token is `light-dark()` over the raw `--light-*` and `--dark-*` palettes in `globals.css`; add a new color to both palettes and map it the same way. The page follows the system setting; the header toggle pins a scheme through `<meta name="color-scheme">` (see `src/lib/color-scheme.ts`). Lightning CSS compiles `light-dark()` for older browsers, so do not write manual fallbacks. Use the `dark:` variant only for things that are not colors, such as which icon shows; never key styles off a JS-set class. Check every visual change in both schemes.
- **Width**: pages use the full screen. `Container` caps content at 120rem with the `gutter` on each side; limit line length on the text itself (`max-w-xl`, `max-w-2xl`), not with narrow page containers.
- **Header**: `SiteHeader` is fixed and `main` has `pt-header`. A section that should run under the header, like the home hero, adds `-mt-header`.
- **Layer colors** live in `src/content/layers.ts`, one set per scheme, not in CSS, because the WebGL scene reads them too. In the DOM, pass both values as custom properties to the `fill-scheme`, `stroke-scheme`, `bg-scheme` or `outline-scheme` utilities (see `StackDiagram`, `LayerSwatch`). Show a layer's color with `LayerSwatch`.
- **Type**: headings and leads use the named styles `text-display`, `text-title`, `text-heading-xl`, `text-heading-lg`, `text-heading-md`, `text-heading-sm`, `text-lead` and `text-meta`. Each sets size, line height, tracking and weight, so add `font-*`, `tracking-*` or `leading-*` next to one only to override it on purpose. Body copy uses `text-sm` to `text-2xl`. Headings and labels are in sentence case; no all-caps labels.
- **Radius**: only `rounded-sm` (swatches), `rounded-md` (buttons, small panels), `rounded-lg` (cards, screenshots) and `rounded-full` exist. Any other radius class generates no CSS.
- **Spacing**: `gutter` is the horizontal page padding and grows from the md breakpoint; `section` and `section-sm` are the vertical rhythm between blocks. Use them as `px-gutter`, `py-section`, `mt-section-sm`.
- **Components**: build from `src/components/ui` (`Button`, `Container`, `BackLink`) before writing new markup. Keep those components free of `"use client"` so server components can use them. Page chrome is `SiteHeader` and `SiteFooter`, rendered once in the root layout.
- **Content**: projects come from `src/content/projects.ts` and render through `src/app/projects/[slug]/page.tsx`; do not add one page file per project. The `add-project` skill covers adding one.
- **3D**: follow the `three-scene` skill for anything in `src/components/stack`.
- **New token names**: when adding a text, spacing or container token, also add its name to `extendTailwindMerge` in `src/lib/utils.ts`. Without that, `cn()` mistakes the class for a color or drops it when merging.
- **Token values** for color, type, radius and spacing are literal (hex, `rgb()`, `rem`), not `var()` or `color-mix()`, so they can be exported to a design system unchanged.
- **Motion**: the hero's 3D intro and its scroll story are the orchestrated moment. Elsewhere, motion only answers the user (hover, focus), and transforms carry `motion-reduce:transition-none`.
- **Quality floor**: text contrast of at least 4.5:1, a visible keyboard focus state (the global `:focus-visible` outline), touch targets of at least 44 px (`min-h-11`), and no horizontal scrolling at 320 px.
