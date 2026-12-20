import { useEffect, useState } from "react";
import { useReducedMotion } from "./use-reduced-motion";
import { detectSceneTier, type SceneTier } from "./scene-tier";
import { runAfterFirstInteraction } from "./schedule";

/** The 3D tier for this visit. Static until the visitor first interacts with
    the loaded page, so WebGL never competes with loading, and static whenever
    the visitor asks for reduced motion. */
export function useSceneTier(): SceneTier {
  const [detected, setDetected] = useState<SceneTier>("static");
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const controller = new AbortController();
    runAfterFirstInteraction(
      () => setDetected(detectSceneTier()),
      controller.signal,
    );
    return () => controller.abort();
  }, []);

  return reducedMotion ? "static" : detected;
}
