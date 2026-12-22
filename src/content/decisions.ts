// Architecture decisions behind this site, shown under "How I work". The
// featured one carries a measured before and after.

export const featuredDecision = {
  title: "The 3D scene loads after the first interaction",
  text: "three.js outweighs the rest of the page. Instead of blocking the first screen, the scene waits for the visitor's first interaction and shows a light SVG drawing until then.",
  source:
    "Lighthouse, mobile profile, the same page before and after the change.",
  metrics: [
    {
      label: "Lighthouse score on mobile",
      before: 56,
      after: 95,
      unit: "",
      max: 100,
    },
    {
      label: "Total blocking time",
      before: 1329,
      after: 40,
      unit: " ms",
      max: 1329,
    },
  ],
} as const;

export const decisions = [
  {
    title: "Graphics quality matched to the device",
    text: "Data saver, memory and CPU cores pick a quality tier. A weaker phone gets a smooth scene instead of a beautiful one that stutters.",
  },
  {
    title: "Only what must run on the client",
    text: "The server renders the pages. The browser gets small islands of interaction, and three.js never lands in the first bundle.",
  },
  {
    title: "One token system, two themes",
    text: "Colors are light-dark() tokens, so the light and dark themes share the same names, with no exceptions inside components.",
  },
] as const;
