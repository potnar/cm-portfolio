"use client";

// The interactive half of the hero: the section, its sticky full-screen 3D
// scene and the scroll logic that drives it. HeroStory passes the text in as
// children, so that markup is rendered on the server and adds no client code.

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
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useScheme } from "@/lib/use-scheme";
import { useScrollProgress } from "@/lib/use-scroll-progress";
import { cn } from "@/lib/utils";
import { StackDiagram } from "./StackDiagram";

const StackScene = dynamic(() => import("./StackScene"), { ssr: false });

/** Without WebGL the canvas throws; the SVG drawing takes its place. */
class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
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
  const reducedMotion = useReducedMotion();
  const scheme = useScheme();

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
          <div
            aria-hidden
            className={cn(
              "absolute top-[10%] left-1/2 aspect-square w-[min(80vw,42svh)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(61_85_255/0.28),transparent)] transition-opacity duration-700 lg:top-1/2 lg:left-[71%] lg:w-[min(48vw,80svh)] lg:-translate-y-1/2",
              ready && "opacity-0",
            )}
          />
          <SceneBoundary
            fallback={
              <StackDiagram className="absolute top-[10%] left-1/2 h-[40svh] w-auto -translate-x-1/2 lg:top-1/2 lg:left-[71%] lg:h-[78svh] lg:-translate-y-1/2" />
            }
          >
            <div
              className={cn(
                "absolute inset-0 opacity-0 transition-opacity duration-700",
                ready && "opacity-100",
              )}
            >
              <StackScene
                active={active}
                progress={progress}
                reducedMotion={reducedMotion}
                running={onScreen}
                scheme={scheme}
                onReady={() => setReady(true)}
              />
            </div>
          </SceneBoundary>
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
