import type { CSSProperties } from "react";
import type { Season } from "@/lib/season";

/** Weather falling over the page, animated entirely in CSS (`.season-fall`
    in globals.css). Each particle gets its own position, depth, speed and
    sway here, on the server, from a seeded generator, so the markup is the
    same on every render and no JavaScript runs in the browser.

    The pages are prerendered and the season is only known in the browser,
    so every built season is rendered and CSS shows the one on <html
    data-season>, only with the effects on and motion allowed. Hidden sets
    are `display: none`: no layout, no animation. A new season is one more
    entry in FALLS and its particle styles in globals.css. */

type Random = () => number;
type Particle = (next: Random) => CSSProperties;

/** mulberry32: a tiny seeded generator, so server renders stay identical. */
function random(seed: number): Random {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Snow at terminal velocity: steady falls, dots that sway on two cycles. */
const snowflake: Particle = (next) => {
  // 0 is far away, 1 is right in front of the visitor.
  const depth = next() ** 1.6;
  const fall = 26 - depth * 16 + next() * 4;
  const swayTime = 2.5 + next() * 3;
  return {
    "--x": `${(next() * 100).toFixed(2)}%`,
    "--size": `${(2 + depth * 5).toFixed(1)}px`,
    "--opacity": (0.35 + depth * 0.6).toFixed(2),
    "--fall": `${fall.toFixed(1)}s`,
    // Snow sets in rather than being there: about one flake in ten starts
    // part-way down (a negative delay), the rest begin at the top over the
    // length of one fall, so the snowfall thickens over the first 15-25 s.
    "--delay": `${((next() * 1.1 - 0.1) * fall).toFixed(1)}s`,
    "--sway": `${(6 + depth * 30).toFixed(0)}px`,
    "--sway-time": `${swayTime.toFixed(1)}s`,
  } as CSSProperties;
};

/** Blossom petals: light, so they fall slowly, ride a breeze across the
    screen and tumble about their own axis as they go. */
const petal: Particle = (next) => {
  const depth = next() ** 1.4;
  const fall = 36 - depth * 14 + next() * 6;
  return {
    // They start left of where they land: the breeze carries them right.
    "--x": `${(next() * 115 - 20).toFixed(2)}%`,
    "--wind": `${(10 + next() * 16).toFixed(1)}vw`,
    "--size": `${(6 + depth * 8).toFixed(1)}px`,
    "--opacity": (0.5 + depth * 0.45).toFixed(2),
    "--fall": `${fall.toFixed(1)}s`,
    "--delay": `${((next() * 1.1 - 0.1) * fall).toFixed(1)}s`,
    "--sway": `${(10 + depth * 34).toFixed(0)}px`,
    "--sway-time": `${(3 + next() * 3).toFixed(1)}s`,
    "--tumble": `${(3.5 + next() * 4.5).toFixed(1)}s`,
    // The axis the petal spins about, so no two flip alike.
    "--axis": `${(next() * 2 - 1).toFixed(2)} 1 ${next().toFixed(2)}`,
  } as CSSProperties;
};

/** Summer: fireflies and pollen, light enough to rise on warm air. They
    drift up the screen, wander wide and pulse with light. */
const mote: Particle = (next) => {
  const depth = next() ** 1.5;
  const rise = 46 - depth * 16 + next() * 8;
  return {
    "--x": `${(next() * 100).toFixed(2)}%`,
    "--wind": `${((next() - 0.5) * 14).toFixed(1)}vw`,
    "--size": `${(3 + depth * 4).toFixed(1)}px`,
    "--opacity": (0.45 + depth * 0.5).toFixed(2),
    "--fall": `${rise.toFixed(1)}s`,
    "--delay": `${((next() * 1.1 - 0.1) * rise).toFixed(1)}s`,
    "--sway": `${(16 + depth * 44).toFixed(0)}px`,
    "--sway-time": `${(4 + next() * 4).toFixed(1)}s`,
    "--glow": `${(1.6 + next() * 2.4).toFixed(1)}s`,
  } as CSSProperties;
};

const FALLS: { season: Season; count: number; seed: number; make: Particle }[] =
  [
    { season: "winter", count: 64, seed: 2026, make: snowflake },
    { season: "spring", count: 34, seed: 321, make: petal },
    { season: "summer", count: 30, seed: 77, make: mote },
  ];

const sets = FALLS.map(({ season, count, seed, make }) => {
  const next = random(seed);
  return { season, particles: Array.from({ length: count }, () => make(next)) };
});

export function SeasonFall() {
  return sets.map(({ season, particles }) => (
    <div key={season} aria-hidden className="season-fall" data-season={season}>
      {particles.map((style, index) => (
        <i key={index} style={style} />
      ))}
    </div>
  ));
}
