// Snow piling up on a button or a tile. The snow on top is a height map with
// one column per CSS pixel: each flake that lands adds a small mound where it
// touches down, snow steeper than it can hold slides to the sides, snow that
// reaches an edge falls off in clumps, and a pile grown too high breaks and
// slides away. The canvas is a child of the element, so it scrolls, shakes
// and rotates with it for free. Browser only.

import { subscribeScheme } from "./color-scheme";
import { activeSeason } from "./season";

/** Room around the button that the canvas covers, in CSS pixels: flakes fall
    in from above, clumps drop away below and past the sides. */
export const ROOM = { above: 140, below: 80, side: 16 } as const;

const FALL_SPEED = [34, 52]; // px/s, like the background snow
const FLAKES_PER_SECOND_PER_100PX = 1.6;
const REPOSE = 0.6; // steepest slope snow holds, in px of height per px
const EDGE_HOLD = 2.5; // how high snow sits on an edge before it falls off
const MAX_HEIGHT = 12; // a pile higher than this breaks
const GRAVITY = 900; // px/s²
const CLUMP_AREA = 3; // px² of snow per falling clump
const CORNER_SHARE = 0.4; // share of the corner radius that holds no snow

type Flake = {
  x: number;
  y: number;
  speed: number;
  size: number;
  sway: number;
  swayRate: number;
  phase: number;
};

type Clump = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** Sliding along the top of the pile rather than falling. */
  sliding: boolean;
};

const between = (min: number, max: number) => min + Math.random() * (max - min);

class Pile {
  width = 0;
  height = 0;
  heights = new Float32Array(0);
  flakes: Flake[] = [];
  clumps: Clump[] = [];
  spill = [0, 0];
  nextFlake = between(0.2, 0.6);
  time = 0;
  corner = 5;
  /** Open sky above the element: flakes start falling here. */
  sky: number = ROOM.above;

  resize(width: number, height: number, radius: number) {
    this.corner = Math.round(radius * CORNER_SHARE);
    const columns = Math.max(0, Math.floor(width));
    if (columns !== this.heights.length) {
      const old = this.heights;
      this.heights = new Float32Array(columns);
      for (let i = 0; i < columns && old.length; i++)
        this.heights[i] = old[Math.floor((i / columns) * old.length)];
    }
    this.width = width;
    this.height = height;
  }

  get first() {
    return this.corner;
  }

  get last() {
    return this.heights.length - 1 - this.corner;
  }

  /** Everything on top is thrown off. */
  shake() {
    const { heights } = this;
    for (let i = this.first; i <= this.last; i += 2) {
      const h = heights[i];
      if (h < 0.4) continue;
      const outward = i < heights.length / 2 ? -1 : 1;
      this.clumps.push({
        x: i,
        y: -h * 0.6,
        vx: outward * between(10, 70) + between(-25, 25),
        vy: -between(40, 160),
        size: Math.min(2.6, between(0.8, 1.4) + h * 0.12),
        sliding: false,
      });
    }
    heights.fill(0);
    this.spill = [0, 0];
  }

  step(dt: number) {
    this.time += dt;
    this.spawnFlakes(dt);
    this.moveFlakes(dt);
    this.settle();
    this.moveClumps(dt);
  }

  private spawnFlakes(dt: number) {
    this.nextFlake -= dt;
    if (this.nextFlake > 0) return;
    const rate = (FLAKES_PER_SECOND_PER_100PX * this.width) / 100;
    this.nextFlake = between(0.4, 1.6) / Math.max(rate, 0.1);
    this.flakes.push({
      x: between(-ROOM.side * 0.5, this.width + ROOM.side * 0.5),
      y: -this.sky,
      speed: between(FALL_SPEED[0], FALL_SPEED[1]),
      size: between(1.8, 3),
      sway: between(3, 9),
      swayRate: between(1.2, 2.4),
      phase: between(0, Math.PI * 2),
    });
  }

  private moveFlakes(dt: number) {
    const { heights } = this;
    this.flakes = this.flakes.filter((flake) => {
      flake.y += flake.speed * dt;
      const x =
        flake.x +
        Math.sin(this.time * flake.swayRate + flake.phase) * flake.sway;
      // Only flakes over the button can land; the rest fall past it.
      if (x >= 0 && x < heights.length) {
        const column = Math.min(this.last, Math.max(this.first, Math.round(x)));
        if (flake.y >= -heights[column] - flake.size * 0.5) {
          this.deposit(column, flake.size);
          return false;
        }
      }
      return flake.y < this.height + ROOM.below;
    });
  }

  /** A flake becomes a little mound where it lands. */
  private deposit(column: number, size: number) {
    const reach = Math.round(size * 2 + 1);
    const peak = size * 0.45;
    for (let d = -reach; d <= reach; d++) {
      const i = column + d;
      if (i < this.first || i > this.last) continue;
      this.heights[i] += peak * (1 - (d / (reach + 1)) ** 2);
    }
  }

  /** Lets snow slide until no slope is steeper than it can hold, drops what
      reaches an edge and breaks piles that grew too high. */
  private settle() {
    const { heights, first, last } = this;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = first; i < last; i++) {
        const d = heights[i] - heights[i + 1];
        if (Math.abs(d) <= REPOSE) continue;
        const move = ((Math.abs(d) - REPOSE) / 2) * 0.6 * Math.sign(d);
        heights[i] -= move;
        heights[i + 1] += move;
      }
      for (const [side, i] of [
        [0, first],
        [1, last],
      ] as const) {
        const excess = heights[i] - EDGE_HOLD;
        if (excess <= 0) continue;
        heights[i] -= excess * 0.5;
        this.spill[side] += excess * 0.5;
      }
    }

    for (const side of [0, 1] as const) {
      while (this.spill[side] >= CLUMP_AREA) {
        this.spill[side] -= CLUMP_AREA;
        const outward = side === 0 ? -1 : 1;
        this.clumps.push({
          x: side === 0 ? first : last,
          y: -EDGE_HOLD,
          vx: outward * between(12, 40),
          vy: -between(0, 20),
          size: between(1.4, 2.4),
          sliding: false,
        });
      }
    }

    // A pile that grew too high breaks: a slab slides off towards the
    // nearer edge in clumps.
    for (let i = first; i <= last; i++) {
      if (heights[i] <= MAX_HEIGHT) continue;
      const outward = i < heights.length / 2 ? -1 : 1;
      for (let d = -7; d <= 7; d++) {
        const j = i + d;
        if (j < first || j > last) continue;
        const loss = heights[j] * between(0.35, 0.55);
        heights[j] -= loss;
        if (d % 3 === 0) {
          this.clumps.push({
            x: j,
            y: -heights[j],
            vx: outward * between(20, 60),
            vy: 0,
            size: Math.min(3.4, 1.6 + loss * 0.3),
            sliding: true,
          });
        }
      }
      break;
    }
  }

  private moveClumps(dt: number) {
    const { heights, first, last } = this;
    this.clumps = this.clumps.filter((clump) => {
      if (clump.sliding) {
        clump.vx += Math.sign(clump.vx) * 160 * dt;
        clump.x += clump.vx * dt;
        const column = Math.round(clump.x);
        if (column < first || column > last) clump.sliding = false;
        else clump.y = -heights[column] - clump.size * 0.5;
        return true;
      }
      clump.vy += GRAVITY * dt;
      clump.x += clump.vx * dt;
      clump.y += clump.vy * dt;
      return clump.y < this.height + ROOM.below;
    });
  }

  /** The height map averaged over a few neighbouring columns. */
  private soften() {
    const { heights } = this;
    const soft = new Float32Array(heights.length);
    const reach = 3;
    for (let i = 0; i < heights.length; i++) {
      let sum = 0;
      let weight = 0;
      for (let d = -reach; d <= reach; d++) {
        const j = i + d;
        if (j < 0 || j >= heights.length) continue;
        const w = reach + 1 - Math.abs(d);
        sum += heights[j] * w;
        weight += w;
      }
      soft[i] = sum / weight;
    }
    return soft;
  }

  draw(context: CanvasRenderingContext2D, colors: Colors) {
    const { first, last } = this;
    const bottom = this.height + ROOM.below;
    const fade = (y: number) =>
      Math.max(0, Math.min(1, (y + this.sky) / 12, (bottom - y) / 24));

    context.fillStyle = colors.snow;
    for (const flake of this.flakes) {
      const x =
        flake.x +
        Math.sin(this.time * flake.swayRate + flake.phase) * flake.sway;
      context.globalAlpha = fade(flake.y);
      context.beginPath();
      context.arc(x, flake.y, flake.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    // Drawn from a softened copy of the height map, so the snow reads as
    // rounded drifts rather than the jagged columns it is simulated in. One
    // shape per stretch of snow, sunk 2 px into the button's top edge so it
    // sits on it rather than floating above.
    const soft = this.soften();
    const snow = new Path2D();
    let i = first;
    while (i <= last) {
      if (soft[i] < 0.2) {
        i++;
        continue;
      }
      const start = i;
      while (i <= last && soft[i] >= 0.2) i++;
      const end = i - 1;
      snow.moveTo(start - 1, 2);
      snow.lineTo(start - 1, -soft[start] * 0.5);
      for (let j = start; j < end; j += 2) {
        const next = Math.min(j + 2, end);
        snow.quadraticCurveTo(
          j + 0.5,
          -soft[j],
          (j + next) / 2 + 0.5,
          -(soft[j] + soft[next]) / 2,
        );
      }
      snow.lineTo(end + 1, -soft[end] * 0.5);
      snow.lineTo(end + 1, 2);
      snow.closePath();
    }

    // The cap's shadow: the same shape 1 px lower in a dark tint, drawn
    // first. Far cheaper than shadowBlur, which blurs on every frame.
    context.save();
    context.translate(0, 1);
    context.fillStyle = "rgb(12 18 48 / 0.3)";
    context.fill(snow);
    context.restore();
    context.fillStyle = colors.cap;
    context.fill(snow);

    for (const clump of this.clumps) {
      context.globalAlpha = fade(clump.y);
      context.beginPath();
      context.arc(clump.x, clump.y, clump.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }
}

type Colors = { snow: string; cap: string };

/** How far above `element` flakes can fall from. Another seasonal element
    above it, like a tile in the row above, is a roof: its flakes would
    otherwise be drawn over that element's content, so they start below it,
    as if they had fallen behind it. */
function openSky(element: HTMLElement) {
  const own = element.getBoundingClientRect();
  let sky: number = ROOM.above;
  for (const other of document.querySelectorAll(".season-cap")) {
    if (other === element) continue;
    const rect = other.getBoundingClientRect();
    const overlaps = rect.left < own.right && rect.right > own.left;
    if (overlaps && rect.bottom <= own.top + 1)
      sky = Math.min(sky, own.top - rect.bottom);
  }
  return Math.max(0, sky);
}

function readColors(canvas: HTMLCanvasElement): Colors {
  const style = getComputedStyle(canvas);
  return {
    snow: style.color,
    cap: style.fill,
  };
}

/** Runs the pile on `canvas`, which must be a child of the button or tile it sits on,
    until the signal aborts. It only animates while snow is on, motion is
    allowed, the button is on screen and the tab is visible. */
export function animateSnowPile(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
) {
  const button = canvas.parentElement;
  const context = canvas.getContext("2d");
  if (!button || !context) return;

  const pile = new Pile();
  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  let colors = readColors(canvas);
  let onScreen = false;
  let frame = 0;
  let last = 0;

  const snowOn = () => activeSeason() === "winter";
  const shouldRun = () =>
    snowOn() && motion.matches && onScreen && !document.hidden;

  const resize = () => {
    const width = button.offsetWidth;
    const height = button.offsetHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round((width + ROOM.side * 2) * scale);
    canvas.height = Math.round((height + ROOM.above + ROOM.below) * scale);
    context.setTransform(
      scale,
      0,
      0,
      scale,
      ROOM.side * scale,
      ROOM.above * scale,
    );
    pile.resize(
      width,
      height,
      parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0,
    );
    pile.sky = openSky(button);
  };

  const render = () => {
    context.clearRect(
      -ROOM.side,
      -ROOM.above,
      pile.width + ROOM.side * 2,
      pile.height + ROOM.above + ROOM.below,
    );
    pile.draw(context, colors);
  };

  const tick = (now: number) => {
    // Long gaps (a background tab, a slow frame) are not simulated in one go.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    pile.step(dt);
    render();
    frame = requestAnimationFrame(tick);
  };

  const update = () => {
    if (shouldRun()) {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const shake = () => {
    if (!frame) return;
    pile.shake();
  };

  // The icicles (a CSS animation on ::after) fell off with the snow, so once
  // the element is let go they grow again from nothing.
  const regrowIcicles = () => {
    if (button.matches(":hover, :focus-visible, :has(:focus-visible)")) return;
    for (const animation of button.getAnimations({ subtree: true }))
      if (
        animation instanceof CSSAnimation &&
        animation.animationName === "snow-icicles-build"
      )
        animation.currentTime = 0;
  };

  resize();
  const resizer = new ResizeObserver(() => {
    resize();
    render();
  });
  resizer.observe(button);

  const visibility = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    },
    { rootMargin: `${ROOM.above}px 0px ${ROOM.below}px` },
  );
  visibility.observe(button);

  const snowState = new MutationObserver(update);
  snowState.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-season", "data-effects"],
  });

  const listen = { signal, passive: true } as const;
  motion.addEventListener("change", update, { signal });
  document.addEventListener("visibilitychange", update, { signal });
  button.addEventListener("pointerenter", shake, listen);
  button.addEventListener("pointerleave", regrowIcicles, listen);
  button.addEventListener("focusout", () => setTimeout(regrowIcicles), listen);
  button.addEventListener(
    "focusin",
    () => {
      // A tile is focused through the link inside it.
      if (button.matches(":focus-visible, :has(:focus-visible)")) shake();
    },
    listen,
  );
  const stopScheme = subscribeScheme(() => {
    colors = readColors(canvas);
  });

  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      visibility.disconnect();
      snowState.disconnect();
      stopScheme();
    },
    { once: true },
  );
}
