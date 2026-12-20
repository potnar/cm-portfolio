import type { CSSProperties } from "react";

/** Falling snow over the page, animated entirely in CSS (see `.snowfall` in
    globals.css). Each flake gets its own position, depth, speed and sway
    here, on the server, from a seeded generator, so the markup is the same on
    every render and no JavaScript runs in the browser. Hidden unless
    <html data-snow="on"> and the visitor allows motion. */

const FLAKES = 64;

/** mulberry32: a tiny seeded generator, so server renders stay identical. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const next = random(2026);

const flakes = Array.from({ length: FLAKES }, () => {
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
});

export function Snowfall() {
  return (
    <div aria-hidden className="snowfall">
      {flakes.map((style, index) => (
        <i key={index} style={style} />
      ))}
    </div>
  );
}
