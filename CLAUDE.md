# CM Portfolio

Personal portfolio of Mikołaj Cholewa. Next.js 16 (App Router), React 19, Tailwind CSS 4, deployed on Vercel.

## Language

- Reply to the owner in Polish.
- Site copy is Polish, with correct diacritics. Code, comments, commit messages and these instruction files are English.

## Checks

Run all four before proposing a commit:

- `npx tsc --noEmit`
- `npm run lint`
- `npx --yes prettier@3 --end-of-line auto --check "src/**/*.{ts,tsx,css}"`. Prettier is not a dependency and has no config file; the source follows its defaults.
- `npm run build`

## Git and deployment

- Pushing to `main` deploys to production on Vercel. Work on a feature branch; every pushed branch gets a preview deployment.
- Commit messages use Conventional Commits prefixes (`feat:`, `fix:`, `refactor:`, `chore:`) and a body that says why.
- The repository is public. Never commit secrets, tokens or anything from `.env*`.

## Working rules

- Next.js 16 and Tailwind CSS 4 differ from older versions in ways that are easy to get wrong from memory: Tailwind is configured in `src/app/globals.css` (there is no `tailwind.config`), route `params` are Promises, and a `"use client"` file cannot export `metadata`. Read the current docs when unsure.
- Check every change to styles, tokens, components or page markup with the `visual-compare` skill before reporting it as done. A refactor has to come out identical.
- Measure SEO, metadata and bundle-size work with the `site-audit` skill, before and after.
- Look up current library docs with the `context7` plugin (Next.js, React Three Fiber, three.js, Tailwind CSS) and modern CSS and HTML features with the `modern-web-guidance` plugin, instead of relying on memory.
- Add or update projects with the `add-project` skill; work on the hero's 3D scene with the `three-scene` skill.

## Design direction

The owner wants the site to look as modern as possible: a modern 3D site of a lead frontend architect, where the 3D dominates the screen rather than sitting beside the text. On 2026-11-02 they approved direction "A: Warstwy" from the Claude Design canvas and then its dark, full-screen, full-width form; `.claude/rules/design-system.md` describes it. Changes inside that direction need no new approval. For a new direction, or a change to the palette, typefaces or overall layout, load the `frontend-design` skill first and present the proposal for approval before implementing it.
