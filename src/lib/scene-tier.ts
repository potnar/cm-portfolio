// How much 3D the visitor's device should get. The hero shows its SVG drawing
// first and starts WebGL only where it can run smoothly. Browser only.

/** full: the whole scene. lite: a coarser terrain, fewer flakes and a lower
    pixel ratio for phones and modest hardware. static: the SVG drawing only. */
export type SceneTier = "full" | "lite" | "static";

/** Hints that not every browser exposes: Chromium has both, Safari neither. */
type NavigatorHints = {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/** Reads the visitor's data preferences and the device's memory, cores,
    screen and pointer. Cheap: no GPU work. Reduced motion is not read here;
    it can change at any time, so the caller follows it live. Whether the GPU
    renders in hardware is only known once the scene asks for a WebGL context
    with failIfMajorPerformanceCaveat. */
export function detectSceneTier(): SceneTier {
  const { deviceMemory, connection } = navigator as Navigator & NavigatorHints;
  const cores = navigator.hardwareConcurrency;

  const savesData =
    connection?.saveData === true ||
    matchMedia("(prefers-reduced-data: reduce)").matches;
  const weak = (deviceMemory !== undefined && deviceMemory <= 2) || cores <= 2;
  if (savesData || weak) return "static";

  const modest =
    (deviceMemory !== undefined && deviceMemory <= 4) ||
    cores <= 4 ||
    !matchMedia("(min-width: 48rem) and (pointer: fine)").matches;
  return modest ? "lite" : "full";
}
