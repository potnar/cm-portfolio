"use client";

import { useEffect, useRef } from "react";
import { runAfterFirstInteraction } from "@/lib/schedule";
import { animateSnowPile, ROOM } from "@/lib/snow-pile";

/** Snow that piles up on the button it is placed in, where the flakes land
    (see src/lib/snow-pile.ts). It starts at the visitor's first interaction,
    like the 3D scene, so loading the page never pays for it; CSS shows
    it only in season and when the visitor allows motion; otherwise the
    button wears a still cap drawn in CSS. */
export function SnowPile() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const controller = new AbortController();
    runAfterFirstInteraction(
      () => animateSnowPile(canvas, controller.signal),
      controller.signal,
    );
    return () => controller.abort();
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="snow-pile"
      // Placement lives on the element, not only in globals.css: if that
      // stylesheet is stale or late, the canvas must still sit over the
      // button and never push the button's own content around.
      style={{
        position: "absolute",
        pointerEvents: "none",
        left: -ROOM.side,
        top: -ROOM.above,
        width: `calc(100% + ${ROOM.side * 2}px)`,
        height: `calc(100% + ${ROOM.above + ROOM.below}px)`,
      }}
    />
  );
}
