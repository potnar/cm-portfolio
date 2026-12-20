"use client";

// The interactive half of the hero: the section, its sticky full-screen 3D
// scene and the scroll logic that drives it. HeroStory passes the text in as
// children, so that markup is rendered on the server and adds no client code.
//
// The SVG drawing of the stack paints with the page. The WebGL scene loads
// only on devices that run it well, once the page is idle, and fades in over
// the drawing when its first frame is ready.

import dynamic from "next/dynamic";
import {
  Component,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { LayerId } from "@/content/layers";
import { useOnScreen } from "@/lib/use-on-screen";
import { useSceneTier } from "@/lib/use-scene-tier";
import { useScheme } from "@/lib/use-scheme";
import { useScrollProgress } from "@/lib/use-scroll-progress";
import { cn } from "@/lib/utils";
import { StackDiagram } from "./StackDiagram";

const StackScene = dynamic(() => import("./StackScene"), { ssr: false });

/** If the scene throws while rendering, it renders nothing and the drawing
    below it stays in view. */
class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The layer whose story step crosses the middle of the screen. Steps are the
    descendants marked with data-step; a step's data-layer names its layer,
    and a step without one (the intro) means none. */
function useActiveLayer(ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState<LayerId | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).dataset.layer;
          setActive(id ? (id as LayerId) : null);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    element
      .querySelectorAll("[data-step]")
      .forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, [ref]);
  return active;
}

export function HeroStage({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const onScreen = useOnScreen(section);
  const progress = useScrollProgress(section);
  const active = useActiveLayer(section);
  const [unsupported, setUnsupported] = useState(false);
  const tier = useSceneTier();
  const scheme = useScheme();
  const quality = unsupported || tier === "static" ? null : tier;
  const sceneShown = quality !== null && ready;

  return (
    <section
      ref={section}
      id="o-mnie"
      aria-labelledby="hero-title"
      className="relative -mt-header"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div
          role="img"
          aria-label="Model 3D aplikacji złożonej z czterech warstw: ruch i 3D, interfejs, API i dane. Przy przewijaniu warstwy rozsuwają się, a opisywana warstwa się podświetla."
          className="absolute inset-0"
        >
          <StackDiagram
            active={active ? [active] : undefined}
            className={cn(
              "absolute top-[10%] left-1/2 h-[40svh] w-auto -translate-x-1/2 transition-opacity duration-700 motion-reduce:transition-none lg:top-1/2 lg:left-[71%] lg:h-[78svh] lg:-translate-y-1/2",
              sceneShown && "opacity-0",
            )}
          />
          {quality && (
            <SceneBoundary>
              <div
                className={cn(
                  "absolute inset-0 opacity-0 transition-opacity duration-700",
                  sceneShown && "opacity-100",
                )}
              >
                <StackScene
                  active={active}
                  progress={progress}
                  quality={quality}
                  running={onScreen}
                  scheme={scheme}
                  onReadyChange={setReady}
                  onUnsupported={() => setUnsupported(true)}
                />
              </div>
            </SceneBoundary>
          )}
        </div>
        {/* Fades the scene out at the bottom, so the story ends softly. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent"
        />
        {/* Keeps text legible where it overlaps the scene. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background via-background/70 to-transparent lg:inset-y-0 lg:right-auto lg:left-0 lg:h-auto lg:w-1/2 lg:bg-gradient-to-r lg:via-background/40"
        />
      </div>

      <div className="relative -mt-[100svh]">{children}</div>
    </section>
  );
}
