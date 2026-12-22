import type { CSSProperties } from "react";

/** mulberry32: a tiny seeded generator, so server renders stay identical. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fireflies resting along the top edge, each with where it flies to when
    disturbed, the loop it wanders there and the beat of its glow. */
function fireflies(count: number, seed: number, reach: number) {
  const next = random(seed);
  return Array.from({ length: count }, (_, i) => {
    const x = ((i + 0.2 + next() * 0.6) / count) * 100;
    return {
      "--x": `${x.toFixed(1)}%`,
      "--size": `${(3.5 + next() * 2).toFixed(1)}px`,
      "--dx": `${Math.round((next() - 0.5) * reach)}px`,
      "--dy": `${Math.round(-(10 + next() * reach * 0.45))}px`,
      "--wx": `${Math.round(4 + next() * 7)}px`,
      "--wy": `${Math.round(3 + next() * 5)}px`,
      "--wander": `${(1.8 + next() * 1.6).toFixed(2)}s`,
      "--glow": `${(1.4 + next() * 1.8).toFixed(2)}s`,
      "--delay": `${Math.round(next() * 300)}ms`,
    } as CSSProperties;
  });
}

const SETS = { button: fireflies(3, 5, 40), tile: fireflies(5, 13, 90) };

/** The fireflies on a `Seasonal` element in summer: they rest on the top
    edge glowing softly, rise and wander above it while the element is
    hovered or focused, and settle back afterwards (`.season-fireflies` in
    globals.css). CSS shows them only in summer with the effects on. */
export function SummerFireflies({ kind }: { kind: "button" | "tile" }) {
  return (
    <span aria-hidden className="season-fireflies">
      {SETS[kind].map((style, index) => (
        <i key={index} style={style} />
      ))}
    </span>
  );
}
