"use client";

import { useEffect, useRef, useState } from "react";

/** Width of the band the route winds through, in px. */
const BAND = 40;
/** Distance between the route's bends, in px. */
const STEP = 120;
/** Where the route starts: level with the chapter's label. */
const START_Y = 14;

/** A small deterministic random sequence, so each chapter winds its own way
    and the server and the browser draw the same route. */
function sequence(seed: string) {
  let state = 0;
  for (const char of seed) state = (state * 31 + char.charCodeAt(0)) >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** A smooth winding path from the top of the rail to its bottom, through
    points that swing left and right; Catmull-Rom curves, as cubic Béziers. */
function routePath(height: number, seed: string) {
  const random = sequence(seed);
  const centre = BAND / 2;
  const points: [number, number][] = [[centre, START_Y]];
  const bends = Math.max(2, Math.round((height - START_Y) / STEP));
  for (let i = 1; i <= bends; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const swing = i === bends ? 0 : side * (9 + random() * 8);
    points.push([centre + swing, START_Y + ((height - START_Y) * i) / bends]);
  }
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[Math.max(0, i - 1)];
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const [x3, y3] = points[Math.min(points.length - 1, i + 2)];
    const c1x = x1 + (x2 - x0) / 6;
    const c1y = y1 + (y2 - y0) / 6;
    const c2x = x2 - (x3 - x1) / 6;
    const c2y = y2 - (y3 - y1) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  return d;
}

/** The winding route on a chapter's rail, wide screens only. It fills in
    behind a runner dot that travels along it as the chapter scrolls by, and
    the dot stays level with the middle of the screen (`.chapter-route-*` in
    globals.css). The rail is measured so the route is drawn in real pixels:
    the dot's `offset-path` cannot be scaled the way an SVG can. */
export function ChapterRoute({ seed }: { seed: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setHeight(Math.round(entry.contentRect.height)),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const d = height > START_Y * 4 ? routePath(height, seed) : null;

  return (
    <div
      ref={box}
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-0 hidden lg:block"
      style={{ width: BAND }}
    >
      {d ? (
        <>
          <svg
            width={BAND}
            height={height}
            viewBox={`0 0 ${BAND} ${height}`}
            fill="none"
            className="absolute inset-0 overflow-visible"
          >
            <path
              d={d}
              className="stroke-border-strong"
              strokeWidth={2}
              strokeLinecap="round"
            />
            <path
              d={d}
              pathLength={1}
              className="chapter-route-line stroke-line"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </svg>
          <span
            className="chapter-route-dot absolute top-0 left-0 size-3.5 rounded-full bg-line"
            style={{ offsetPath: `path("${d}")` }}
          >
            <span className="absolute -inset-1.5 rounded-full bg-line/25" />
          </span>
        </>
      ) : (
        <span
          className="absolute size-3.5 rounded-full bg-line"
          style={{ left: BAND / 2 - 7, top: START_Y - 7 }}
        />
      )}
    </div>
  );
}
