"use client";

// The hero's picture: a drawing of the route that paints with the page, and
// on devices that run it well, the WebGL terrain (terrain-scene.ts), loaded at
// the visitor's first interaction and faded in over the drawing once it has
// drawn its first frame. The scene follows the color scheme, the season on
// show (with its effects on) and whether it is on screen.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { activeSeason, subscribeSeason } from "@/lib/season";
import { useOnScreen } from "@/lib/use-on-screen";
import { useSceneTier } from "@/lib/use-scene-tier";
import { useScheme } from "@/lib/use-scheme";
import { cn } from "@/lib/utils";
import type { TerrainColors, TerrainScene } from "./terrain-scene";

/** Resolves design tokens to the colors the page renders right now, through
    a hidden probe, so light-dark() has already picked the scheme's value. */
function readColors(host: HTMLElement): TerrainColors {
  const probe = document.createElement("span");
  probe.hidden = true;
  host.append(probe);
  const read = (token: string) => {
    probe.style.color = `var(--color-${token})`;
    return getComputedStyle(probe).color;
  };
  const colors = {
    background: read("background"),
    ink: read("foreground"),
    low: read("surface"),
    high: read("primary-hover"),
    route: read("primary-bright"),
    snow: read("snow"),
    petal: read("petal"),
    firefly: read("firefly"),
  };
  probe.remove();
  return colors;
}

const useActiveSeason = () =>
  useSyncExternalStore(subscribeSeason, activeSeason, () => null);

export function HeroScene({ className }: { className?: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<TerrainScene | null>(null);
  const tier = useSceneTier();
  const scheme = useScheme();
  const season = useActiveSeason();
  const onScreen = useOnScreen(wrapper);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // The latest switches, for the scene to start with.
  const latest = useRef({ season, onScreen });
  useEffect(() => {
    latest.current = { season, onScreen };
  });

  useEffect(() => {
    if (tier === "static" || failed) return;
    let cancelled = false;
    import("./terrain-scene")
      .then(({ createTerrainScene }) => {
        const element = canvas.current;
        if (cancelled || !element) return;
        const created = createTerrainScene(element, readColors(element), {
          quality: tier,
          season: latest.current.season,
          still: false,
        });
        created.setRunning(latest.current.onScreen);
        scene.current = created;
        // Show it once its first frame is on the canvas.
        requestAnimationFrame(() => !cancelled && setReady(true));
      })
      .catch((error: unknown) => {
        // A device without hardware WebGL keeps the SVG drawing on purpose;
        // anything else is a bug worth seeing.
        if (!(error instanceof Error && error.name === "WebGLUnavailableError"))
          console.error(error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [tier, failed]);

  useEffect(() => {
    const element = canvas.current;
    if (element) scene.current?.setColors(readColors(element));
  }, [scheme]);
  useEffect(() => scene.current?.setSeason(season), [season]);
  useEffect(() => scene.current?.setRunning(onScreen), [onScreen]);

  const shown = ready && tier !== "static" && !failed;

  return (
    <div
      ref={wrapper}
      role="img"
      aria-label="A running route drawing itself across an island of hills"
      className={cn("relative", className)}
    >
      <svg
        viewBox="0 0 640 540"
        aria-hidden
        className={cn(
          "absolute inset-[8%] size-[84%] transition-opacity duration-700 motion-reduce:transition-none",
          shown && "opacity-0",
        )}
      >
        <path
          d="M330 270c120-6 214 40 220 104s-96 120-232 116-248-52-246-118 138-96 258-102zM334 222c150-10 268 50 274 142s-122 160-292 156-312-70-306-160 174-128 324-138zM326 312c80-4 146 22 150 64s-66 76-156 74-166-30-164-72 90-62 170-66zM322 352c40-2 76 10 78 30s-34 38-80 36-84-14-82-34 44-30 84-32z"
          fill="none"
          className="stroke-border-strong"
          strokeWidth="1.2"
        />
        <path
          pathLength={1}
          d="M52 486C130 452 96 380 176 352S320 372 352 300 292 176 388 140 544 150 588 56"
          fill="none"
          className="route-draw stroke-primary-bright"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="588" cy="56" r="8" className="fill-foreground" />
      </svg>
      <canvas
        ref={canvas}
        className={cn(
          "absolute inset-0 size-full opacity-0 transition-opacity duration-1000 motion-reduce:transition-none",
          shown && "opacity-100",
        )}
      />
    </div>
  );
}
