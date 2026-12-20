// Shared geometry for the layer stack. The WebGL scene takes the plate size
// and stacking order from here; the SVG drawing (the WebGL fallback and the
// glyph on project cards) also uses the isometric projection and view box.

import type { LayerId } from "@/content/layers";

/** Plate size along x and z, thickness along y, and the gap between plates. */
export const PLATE = { size: 3, thickness: 0.14, gap: 1.25 } as const;

/** Visible world area in projected units; its 3:4 ratio is the stack's box. */
export const VIEW = { width: 4.8, height: 6.4 } as const;

/** Bottom to top, so index * gap gives a plate's height. */
export const STACK_ORDER: LayerId[] = ["data", "api", "ui", "motion"];

export function plateY(id: LayerId) {
  return (STACK_ORDER.indexOf(id) - (STACK_ORDER.length - 1) / 2) * PLATE.gap;
}

const SQRT2 = Math.SQRT2;
const SQRT6 = Math.sqrt(6);

/** World point to screen point, seen from (1, 1, 1); screen y grows down. */
export function project(x: number, y: number, z: number): [number, number] {
  return [(x - z) / SQRT2, (x + z - 2 * y) / SQRT6];
}

/** Corners where guides run between the plates: left, then right. */
export const GUIDE_CORNERS: [number, number][] = [
  [-PLATE.size / 2, PLATE.size / 2],
  [PLATE.size / 2, -PLATE.size / 2],
];
