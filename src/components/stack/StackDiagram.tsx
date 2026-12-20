import type { LayerId } from "@/content/layers";
import { layerById } from "@/content/layers";
import { cn } from "@/lib/utils";
import {
  GUIDE_CORNERS,
  PLATE,
  STACK_ORDER,
  VIEW,
  plateY,
  project,
} from "./geometry";

type StackDiagramProps = {
  /** Layers drawn in color; the rest are drawn as outlines. All by default. */
  active?: LayerId[];
  /** hero: full box with guides and shadow; glyph: cropped to the plates. */
  variant?: "hero" | "glyph";
  /** Accessible name; without one the drawing is hidden from assistive tech. */
  label?: string;
  className?: string;
};

const H = PLATE.size / 2;
const T = PLATE.thickness / 2;

function points(...corners: [number, number, number][]) {
  return corners
    .map(([x, y, z]) =>
      project(x, y, z)
        .map((n) => n.toFixed(3))
        .join(","),
    )
    .join(" ");
}

/** Outline colors for layers a project does not use, light then dark. */
const EMPTY = { fill: ["#ffffff", "#0e1430"], stroke: ["#b5bdd3", "#2e3866"] };

/** An 8-digit hex color, so see-through plates need no fill-opacity. */
function withAlpha(hex: string, opacity: number) {
  if (opacity >= 1) return hex;
  const alpha = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, "0");
  return hex + alpha;
}

type Face = "top" | "left" | "right";

/** CSS variables for the fill-scheme and stroke-scheme utilities. */
function faceStyle(id: LayerId, face: Face, filled: boolean) {
  const { light, dark } = layerById[id].color;
  return {
    "--light": filled ? withAlpha(light[face], light.opacity) : EMPTY.fill[0],
    "--dark": filled ? withAlpha(dark[face], dark.opacity) : EMPTY.fill[1],
    "--stroke-light": filled ? light.edge : EMPTY.stroke[0],
    "--stroke-dark": filled ? dark.edge : EMPTY.stroke[1],
  } as React.CSSProperties;
}

function Plate({ id, filled }: { id: LayerId; filled: boolean }) {
  const y = plateY(id);
  const shared = {
    className: "fill-scheme stroke-scheme",
    strokeWidth: 1,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <g>
      <polygon
        {...shared}
        style={faceStyle(id, "right", filled)}
        points={points(
          [H, y + T, -H],
          [H, y + T, H],
          [H, y - T, H],
          [H, y - T, -H],
        )}
      />
      <polygon
        {...shared}
        style={faceStyle(id, "left", filled)}
        points={points(
          [-H, y + T, H],
          [H, y + T, H],
          [H, y - T, H],
          [-H, y - T, H],
        )}
      />
      <polygon
        {...shared}
        style={faceStyle(id, "top", filled)}
        points={points(
          [-H, y + T, -H],
          [H, y + T, -H],
          [H, y + T, H],
          [-H, y + T, H],
        )}
      />
    </g>
  );
}

function Guides({ below, above }: { below: LayerId; above: LayerId }) {
  const from = plateY(below) + T;
  const to = plateY(above) - T;
  return (
    <g
      className="stroke-scheme"
      strokeWidth={1}
      style={
        {
          "--stroke-light": EMPTY.stroke[0],
          "--stroke-dark": EMPTY.stroke[1],
        } as React.CSSProperties
      }
    >
      {GUIDE_CORNERS.map(([x, z], i) => {
        const [x1, y1] = project(x, from, z);
        const [x2, y2] = project(x, to, z);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </g>
  );
}

export function StackDiagram({
  active = STACK_ORDER,
  variant = "hero",
  label,
  className,
}: StackDiagramProps) {
  const hero = variant === "hero";
  const viewBox = hero
    ? `${-VIEW.width / 2} ${-VIEW.height / 2} ${VIEW.width} ${VIEW.height}`
    : "-2.2 -2.9 4.4 5.8";
  const [shadowX, shadowY] = project(0, plateY("data") - 0.55, 0);

  return (
    <svg
      viewBox={viewBox}
      className={cn("block", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {hero && (
        <>
          <defs>
            <radialGradient id="stack-shadow">
              <stop offset="0" stopColor="#3d55ff" stopOpacity="0.28" />
              <stop offset="1" stopColor="#3d55ff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse
            cx={shadowX}
            cy={shadowY}
            rx={2.4}
            ry={2.4 / Math.sqrt(3)}
            fill="url(#stack-shadow)"
          />
        </>
      )}
      {STACK_ORDER.map((id, i) => (
        <g key={id}>
          <Plate id={id} filled={active.includes(id)} />
          {hero && i < STACK_ORDER.length - 1 && (
            <Guides below={id} above={STACK_ORDER[i + 1]} />
          )}
        </g>
      ))}
    </svg>
  );
}
