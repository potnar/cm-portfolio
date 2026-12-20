---
name: add-project
description: Add a project to the portfolio or update one, including its screenshot from the live demo. Use when the owner names a new app, demo URL or repository to show, asks to change a project's description, tech or links, or wants a fresh screenshot.
argument-hint: "<project name, demo URL or GitHub repo>"
---

# Add or update a project

Every project is one entry in `src/content/projects.ts`. The home page card and the page at `/projects/<slug>` are both generated from it, so there is nothing else to edit.

## Steps

1. **Collect the facts from the owner or from the project itself.** Read the live demo and the repository README (`https://github.com/potnar/<repo>`) and ask the owner about anything you cannot verify there. Never invent features, results, metrics or clients.
2. **Write the entry** following the type at the top of `projects.ts`:
   - `slug`: lowercase, hyphenated; it becomes the URL.
   - `summary`: one sentence of 70 to 160 characters. It doubles as the meta description.
   - `intro`: two or three sentences that open the project page.
   - `stack`: each technology under the layer it belongs to (`motion`, `ui`, `api`, `data`; see `src/content/layers.ts`). The layers present decide the glyph on the card.
   - `cardTech`: at most five names for the card.
   - `highlights`, `checklist`, `note`: optional sections of the page; leave out what there is nothing true to say about.
   - `links`: the demo first (it becomes the primary button), then the code.
   - Copy is Polish with full diacritics, in sentence case.
3. **Capture the screenshot** with the `chrome-devtools-mcp` tools:
   - Open the demo in a new page and set the viewport to `1440x900x1`.
   - Hide the scrollbar: run `() => { const s = document.createElement('style'); s.textContent = 'html{scrollbar-width:none} ::-webkit-scrollbar{display:none}'; document.head.appendChild(s); }`.
   - Wait until the page has real content. WebGL demos need a few seconds; an empty state is worth a word to the owner.
   - Save it with `take_screenshot` as `webp`, quality 82, to `public/projects/<slug>.webp`, look at it, and set `cover` with a Polish `alt` that says what the screen shows.
   - Without a working demo, leave `cover` out; the card then shows the layer drawing.
4. **Check**: the four checks from CLAUDE.md, then the `site-audit` skill for the new route's title and description, and a look at the card and the page at 1440 and 390 px wide.
