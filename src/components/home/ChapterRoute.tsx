"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

/** Width of the band the route winds through, in px. */
const BAND = 40;
/** Distance between the route's bends, in px. */
const STEP = 120;
/** Where the route starts: level with the chapter's label. */
const START_Y = 14;

type Point = [number, number];
type Segment = [Point, Point, Point, Point];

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

/** A smooth winding route from the top of the rail to its bottom, through
    points that swing left and right; Catmull-Rom curves, as cubic Béziers. */
function routeSegments(height: number, random: () => number): Segment[] {
  const centre = BAND / 2;
  const points: Point[] = [[centre, START_Y]];
  const bends = Math.max(2, Math.round((height - START_Y) / STEP));
  for (let i = 1; i <= bends; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const swing = i === bends ? 0 : side * (9 + random() * 8);
    points.push([centre + swing, START_Y + ((height - START_Y) * i) / bends]);
  }
  return points.slice(0, -1).map((p1, i) => {
    const p0 = points[Math.max(0, i - 1)];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    return [
      p1,
      [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
      p2,
    ];
  });
}

const fixed = (n: number) => n.toFixed(1);

function pathData(segments: Segment[]) {
  let d = `M${fixed(segments[0][0][0])} ${fixed(segments[0][0][1])}`;
  for (const [, c1, c2, p] of segments)
    d += ` C${fixed(c1[0])} ${fixed(c1[1])} ${fixed(c2[0])} ${fixed(c2[1])} ${fixed(p[0])} ${fixed(p[1])}`;
  return d;
}

function bezier(s: Segment, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const e = t * t * t;
  return [
    a * s[0][0] + b * s[1][0] + c * s[2][0] + e * s[3][0],
    a * s[0][1] + b * s[1][1] + c * s[2][1] + e * s[3][1],
  ];
}

/** A place on the route: where it is, which way the route runs there (in
    degrees) and the unit normal pointing to its right-hand side. */
type Spot = { x: number; y: number; angle: number; nx: number; ny: number };

/** Spots every `spacing` px along the route, skipping the first stretch so
    nothing crowds the chapter label. */
function spotsAlong(segments: Segment[], spacing: number): Spot[] {
  const fine: Point[] = [];
  for (const segment of segments)
    for (let i = 0; i < 24; i++) fine.push(bezier(segment, i / 24));
  fine.push(segments[segments.length - 1][3]);

  const spots: Spot[] = [];
  let travelled = 0;
  let next = spacing;
  for (let i = 1; i < fine.length; i++) {
    const [x0, y0] = fine[i - 1];
    const [x1, y1] = fine[i];
    const length = Math.hypot(x1 - x0, y1 - y0);
    travelled += length;
    if (travelled >= next && length > 0) {
      const tx = (x1 - x0) / length;
      const ty = (y1 - y0) / length;
      spots.push({
        x: x1,
        y: y1,
        angle: (Math.atan2(ty, tx) * 180) / Math.PI,
        nx: -ty,
        ny: tx,
      });
      next += spacing;
    }
  }
  return spots;
}

/** Which seasons a decoration shows in: "plain" is when no built season's
    effects are on (`.route-when` in globals.css). */
type When = "plain" | "spring" | "summer" | "winter";
const when = (...seasons: When[]) => ({
  className: "route-when",
  "data-when": seasons.join(" "),
});

/** A cherry blossom on the vine, a bud until the visitor points at the
    rail: then it opens, its five petals turning out from the bud and its
    heart showing (`.route-blossom` in globals.css, driven by `--open`).
    `turn` points the bud away from the stem; `order` staggers the opening. */
function Blossom({
  x,
  y,
  r,
  turn,
  order,
}: {
  x: number;
  y: number;
  r: number;
  turn: number;
  order: number;
}) {
  return (
    <g transform={`translate(${fixed(x)} ${fixed(y)}) rotate(${fixed(turn)})`}>
      <g
        className="route-blossom"
        style={{ "--delay": `${(order % 6) * 70}ms` } as CSSProperties}
      >
        {[0, 1, 2, 3, 4].map((n) => (
          <ellipse
            key={n}
            cy={-r * 1.05}
            rx={r * 0.78}
            ry={r * 1.05}
            className="fill-petal"
            style={{ "--n": n } as CSSProperties}
          />
        ))}
        <ellipse
          cy={0.4}
          rx={r * 0.6}
          ry={r * 0.45}
          className="route-blossom-cup fill-blossom-leaf"
        />
        <circle
          r={r * 0.62}
          className="route-blossom-heart fill-blossom-heart"
        />
      </g>
    </g>
  );
}

/** Summer's gravel road, seen from above: two worn wheel ruts, a thin strip
    of grass along its crown, gravel scattered across it and grass grown
    over both verges. Each layer is one path, however long the road, so a
    long chapter adds no elements. */
function gravelRoad(segments: Segment[], random: () => number) {
  const spots = spotsAlong(segments, 1.6);
  const at = (spot: Spot, across: number, along = 0): Point => [
    spot.x + spot.nx * across + spot.ny * along,
    spot.y + spot.ny * across - spot.nx * along,
  ];
  const pt = ([x, y]: Point) => `${fixed(x)} ${fixed(y)}`;
  const line = (across: number) =>
    spots
      .filter((_, i) => i % 2 === 0)
      .map((spot, i) => `${i ? "L" : "M"}${pt(at(spot, across))}`)
      .join("");

  // A blade of grass: a thin triangle from its root, leaning as it grows.
  const blade = (spot: Spot, root: number, out: number, length: number) => {
    const width = 0.3 + random() * 0.25;
    const along = (random() - 0.5) * 1.6;
    // Blades lie over at all angles, more along the road than across it.
    const lie = (random() - 0.5) * 1.8 * length;
    const tip = at(
      spot,
      root + out * length * (0.35 + random() * 0.45),
      along + lie,
    );
    return `M${pt(at(spot, root, along - width))}L${pt(tip)}L${pt(at(spot, root, along + width))}Z`;
  };
  const verge = ["", ""];
  const crown: string[] = [];
  const stones = ["", ""];
  for (const spot of spots) {
    for (const side of [1, -1]) {
      for (let n = 0; n < 4; n++) {
        // Rooted just over the road's edge, so the grass softens it.
        const root = side * (4.4 + random() ** 0.7 * 3.2);
        const length = 1.4 + random() ** 1.8 * 3.6;
        verge[random() < 0.55 ? 0 : 1] += blade(spot, root, side, length);
      }
    }
    if (random() < 0.7)
      crown.push(
        blade(
          spot,
          (random() - 0.5) * 0.8,
          random() < 0.5 ? 1 : -1,
          0.8 + random() * 1.4,
        ),
      );
    for (let n = 0; n < 2; n++) {
      const [x, y] = at(spot, (random() - 0.5) * 9.6, (random() - 0.5) * 1.6);
      const r = 0.2 + random() ** 2 * 0.55;
      stones[random() < 0.6 ? 0 : 1] +=
        `M${fixed(x - r)} ${fixed(y)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`;
    }
  }
  return {
    ruts: [line(2.6), line(-2.6)],
    crown: crown.join(""),
    verge,
    stones,
  };
}

/** A vine that grows down the rail as the chapter scrolls by, the dot at
    its growing tip. Spring dresses it in leaves and in blossoms that open
    when the rail is pointed at; in summer it gives way to a gravel road
    with grassy verges; in winter it is bare, with snow on its twigs. */
function Vine({ id, d, segments, seed }: Drawing) {
  const random = sequence(`${seed}-vine`);
  const nodes = spotsAlong(segments, 22).map((spot, i) => ({
    ...spot,
    side: i % 2 === 0 ? 1 : -1,
    size: 0.8 + random() * 0.45,
    flower: random() < 0.3,
    curl: random() < 0.25,
  }));

  const road = gravelRoad(segments, random);

  return (
    <g>
      <path
        d={d}
        className="stroke-border-strong"
        strokeWidth={1.5}
        strokeDasharray="1 6"
        strokeLinecap="round"
      />
      <path
        {...when("plain", "spring", "winter")}
        d={d}
        pathLength={1}
        className="route-when route-vine chapter-route-line"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <g {...when("summer")}>
        {/* The grassy ground the road runs through. */}
        <path
          d={d}
          pathLength={1}
          className="stroke-vine chapter-route-line"
          strokeWidth={19}
          strokeOpacity={0.28}
          strokeLinecap="round"
        />
        <path
          d={d}
          pathLength={1}
          className="stroke-gravel-edge chapter-route-line"
          strokeWidth={13}
          strokeOpacity={0.6}
          strokeLinecap="round"
        />
        <path
          d={d}
          pathLength={1}
          className="stroke-gravel chapter-route-line"
          strokeWidth={11}
          strokeLinecap="round"
        />
      </g>

      <g mask={`url(#${id}-grown)`}>
        <g {...when("plain", "spring")}>
          {nodes.map(({ x, y, angle, side, size, curl }, i) => (
            <g key={i}>
              <g
                transform={`translate(${fixed(x)} ${fixed(y)}) rotate(${fixed(angle - side * 62)}) scale(${size.toFixed(2)})`}
              >
                <path
                  d="M0 0 C3 -3.6 9 -3.6 12 0 C9 3.6 3 3.6 0 0Z"
                  className="fill-blossom-leaf"
                />
                <path d="M1 0 L10 0" className="route-vine" strokeWidth={0.6} />
              </g>
              {curl && (
                <path
                  d="M0 0 c3 -1 5 1 4 3.5 c-0.8 2 -3.4 1.8 -3.2 0"
                  transform={`translate(${fixed(x)} ${fixed(y)}) rotate(${fixed(angle + side * 70)}) scale(${side} 1)`}
                  className="route-vine"
                  fill="none"
                  strokeWidth={0.9}
                  strokeLinecap="round"
                />
              )}
            </g>
          ))}
        </g>
        <g {...when("spring")}>
          {nodes
            .filter((node) => node.flower)
            .map(({ x, y, nx, ny, side }, i) => (
              <Blossom
                key={i}
                x={x - nx * side * 6}
                y={y - ny * side * 6}
                r={3}
                turn={(Math.atan2(-ny * side, -nx * side) * 180) / Math.PI + 90}
                order={i}
              />
            ))}
        </g>
        {/* Summer: the vine gives way to a gravel road. */}
        <g {...when("summer")}>
          {road.ruts.map((rut, i) => (
            <path
              key={i}
              d={rut}
              className="stroke-gravel-edge"
              strokeWidth={2.2}
              strokeOpacity={0.8}
              strokeLinecap="round"
              fill="none"
            />
          ))}
          <path d={road.stones[0]} className="fill-gravel-stone" />
          <path d={road.stones[1]} className="fill-gravel-edge" />
          <path d={road.crown} className="fill-vine" fillOpacity={0.7} />
          <path d={road.verge[1]} className="fill-vine" />
          <path d={road.verge[0]} className="fill-blossom-leaf" />
        </g>
        {/* Bare twigs where the leaves were, snow resting on each. */}
        <g {...when("winter")}>
          {nodes.map(({ x, y, angle, side, size }, i) => (
            <g
              key={i}
              transform={`translate(${fixed(x)} ${fixed(y)}) rotate(${fixed(angle - side * 62)}) scale(${size.toFixed(2)})`}
            >
              <path
                d="M0 0 L8 0 M5 0 l2.4 -2"
                className="route-vine"
                strokeWidth={1.1}
                strokeLinecap="round"
              />
              <ellipse
                cx={4.5}
                cy={-1}
                rx={3.2}
                ry={1.3}
                className="fill-snowcap"
              />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}

type Drawing = { id: string; d: string; segments: Segment[]; seed: string };

/** The route on a chapter's rail, wide screens only. A runner dot travels
    along it as the chapter scrolls by, staying level with the middle of the
    screen, and the route fills in behind it (`.chapter-route-*` in
    globals.css). It is drawn as a vine that grows behind the dot, dressed
    for the season (`.route-when`). The rail is measured so
    the route is drawn in real pixels: the dot's `offset-path` cannot be
    scaled the way an SVG can. */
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

  const segments =
    height > START_Y * 4 ? routeSegments(height, sequence(seed)) : null;
  const d = segments && pathData(segments);
  const id = `route-${seed}`;

  return (
    <div
      ref={box}
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-0 hidden lg:block"
      style={{ width: BAND }}
    >
      {segments && d ? (
        <>
          <svg
            width={BAND}
            height={height}
            viewBox={`0 0 ${BAND} ${height}`}
            fill="none"
            className="absolute inset-0 overflow-visible"
          >
            <defs>
              {/* What the vine has grown: the route drawn as far as the dot,
                  wide enough to uncover the leaves beside it. */}
              <mask id={`${id}-grown`} maskUnits="userSpaceOnUse">
                <path
                  d={d}
                  pathLength={1}
                  className="chapter-route-line"
                  stroke="#fff"
                  strokeWidth={44}
                />
              </mask>
            </defs>
            <Vine id={id} d={d} segments={segments} seed={seed} />
          </svg>
          <span
            className="chapter-route-dot absolute top-0 left-0 size-3.5 rounded-full bg-line"
            style={{ offsetPath: `path("${d}")` }}
          >
            <span className="chapter-route-halo absolute -inset-1.5 rounded-full bg-line/25" />
            {/* Summer: the owner's gravel bike rides the road instead. */}
            <svg
              viewBox="0 0 34 22"
              className="chapter-route-bike absolute top-1/2 left-1/2 hidden h-6 w-9 -translate-x-1/2 -translate-y-[80%]"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Wide gravel tyres. */}
              <g className="stroke-foreground" strokeWidth={2.4}>
                <circle cx={7} cy={15} r={5.4} />
                <circle cx={27} cy={15} r={5.4} />
              </g>
              <g className="stroke-foreground/40" strokeWidth={0.5}>
                <circle cx={7} cy={15} r={3.6} />
                <circle cx={27} cy={15} r={3.6} />
              </g>
              {/* Frame: chainstay, seat tube, top tube, down tube, fork. */}
              <path
                d="M7 15 L14.5 15 L11.4 6.2 L23 6.8 L14.5 15 M7 15 L11.4 6.2 M23 6.8 L27 15"
                className="stroke-line"
                strokeWidth={1.8}
              />
              {/* Saddle, stem and flared drop bars. */}
              <path
                d="M11.4 6.2 L10.8 4.2 M8.8 4 L12.6 4 M23 6.8 L23.4 4.6 L26 4.4 C27.6 4.4 27.8 7.6 26.2 7.8"
                className="stroke-foreground"
                strokeWidth={1.4}
              />
              <circle cx={14.5} cy={15} r={1.5} className="fill-foreground" />
            </svg>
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
