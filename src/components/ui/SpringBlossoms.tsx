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

/** Blossoms in loose clusters along the top edge. Most rest as closed buds,
    about one in four is already open, and each opens at its own moment. */
function blossoms(count: number, seed: number) {
  const next = random(seed);
  const clusters = Math.ceil(count / 2.5);
  return Array.from({ length: count }, (_, i) => {
    const cluster = i % clusters;
    const centre = ((cluster + 0.5) / clusters) * 100 + (next() - 0.5) * 10;
    const x = Math.min(97, Math.max(3, centre + (next() - 0.5) * 8));
    return {
      "--x": `${x.toFixed(1)}%`,
      "--y": `${(next() * 3 - 1).toFixed(1)}px`,
      "--size": `${(12 + next() * 7).toFixed(1)}px`,
      "--angle": `${Math.round(next() * 72)}deg`,
      "--rest": next() < 0.25 ? "0.85" : "0",
      "--delay": `${Math.round(next() * 260)}ms`,
    } as CSSProperties;
  });
}

const SETS = { button: blossoms(5, 11), tile: blossoms(10, 23) };
const PETALS = [0, 1, 2, 3, 4];

/** The cherry blossoms on a `Seasonal` element in spring: buds on the top
    edge that open when the element is hovered or focused and close again
    afterwards (`.season-blossoms` in globals.css). CSS shows them only in
    spring with the effects on. */
export function SpringBlossoms({ kind }: { kind: "button" | "tile" }) {
  return (
    <span aria-hidden className="season-blossoms">
      {SETS[kind].map((style, index) => (
        <span key={index} style={style}>
          {PETALS.map((petal) => (
            <i key={petal} style={{ "--n": petal } as CSSProperties} />
          ))}
        </span>
      ))}
    </span>
  );
}
