"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Component,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ArrowDown } from "lucide-react";
import { Button, Container } from "@/components/ui";
import { layers, type LayerId } from "@/content/layers";
import { projects } from "@/content/projects";
import { site } from "@/lib/site";
import { useScheme } from "@/lib/use-scheme";
import { cn } from "@/lib/utils";
import { LayerSwatch } from "./LayerSwatch";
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

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
}

/** Scroll progress through the section, 0 at its top and 1 when its end
    reaches the bottom of the screen. Kept in a ref: it changes every frame. */
function useScrollProgress(ref: React.RefObject<HTMLElement | null>) {
  const progress = useRef(0);
  useEffect(() => {
    const update = () => {
      const element = ref.current;
      if (!element) return;
      const box = element.getBoundingClientRect();
      const length = box.height - window.innerHeight;
      progress.current =
        length > 0 ? Math.min(Math.max(-box.top / length, 0), 1) : 0;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref]);
  return progress;
}

/** The layer whose story panel crosses the middle of the screen. */
function useActiveLayer(ref: React.RefObject<HTMLElement | null>) {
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

const projectsByLayer = Object.fromEntries(
  layers.map((layer) => [
    layer.id,
    projects.filter((project) => project.stack[layer.id]?.length),
  ]),
) as Record<LayerId, typeof projects>;

export function HeroStory() {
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

      <div className="relative -mt-[100svh]">
        <Container>
          <div
            data-step
            className="relative flex min-h-svh flex-col pt-[52svh] pb-14 lg:justify-center lg:pt-header lg:pb-0"
          >
            <div className="max-w-2xl lg:max-w-[min(48%,52rem)]">
              <p className="inline-flex items-center gap-2.5 rounded-full border border-border-strong bg-background/60 py-2 pr-4 pl-3 text-sm font-semibold backdrop-blur-sm">
                <span
                  aria-hidden
                  className="size-2.5 rounded-full bg-primary-bright shadow-[0_0_12px_2px] shadow-primary"
                />
                Dostępny do nowych projektów
              </p>
              <h1 id="hero-title" className="mt-7 text-display text-balance">
                Układam aplikacje warstwa po warstwie.
              </h1>
              <p className="mt-7 max-w-xl text-lead text-muted">
                Jako lead frontend architect projektuję interfejsy w React,
                Next.js i TypeScript i dbam, żeby dobrze współgrały z API i bazą
                danych pod spodem.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Button href={`mailto:${site.email}`}>Napisz do mnie</Button>
                <Button
                  href="#projekty"
                  variant="quiet"
                  size="bare"
                  className="text-lg"
                >
                  Zobacz projekty
                </Button>
              </div>
            </div>
            <p className="mt-12 flex items-center gap-3 text-sm text-subtle lg:absolute lg:bottom-10">
              <ArrowDown
                aria-hidden
                className="size-4 motion-safe:animate-bounce"
              />
              Przewiń, żeby rozłożyć aplikację na warstwy
            </p>
          </div>

          <ol>
            {layers.map((layer, i) => (
              <li
                key={layer.id}
                data-step
                data-layer={layer.id}
                className="flex min-h-[90svh] items-end pb-14 lg:items-center lg:pb-0"
              >
                <article className="w-full max-w-xl rounded-lg border border-border bg-background/80 p-6 backdrop-blur-md lg:max-w-[min(40%,36rem)] lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                  <p className="text-meta text-primary-bright">
                    Warstwa {i + 1} z {layers.length}
                  </p>
                  <h2 className="mt-3 flex items-center gap-4 text-heading-xl">
                    <LayerSwatch layer={layer} />
                    {layer.name}
                  </h2>
                  <p className="mt-5 text-lead text-muted">
                    {layer.description}
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {layer.tech.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-border-strong px-3.5 py-1.5 text-sm font-semibold"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm text-muted">
                    W projektach:{" "}
                    {projectsByLayer[layer.id].map((project, j) => (
                      <span key={project.slug}>
                        {j > 0 && ", "}
                        <Link
                          href={`/projects/${project.slug}`}
                          className="font-semibold text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-primary-bright"
                        >
                          {project.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                </article>
              </li>
            ))}
          </ol>
        </Container>
      </div>
    </section>
  );
}
