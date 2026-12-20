// The home page hero and the scroll story of the four layers. A server
// component: HeroStage, the client part, adds the 3D scene behind this text and
// reads the data-step and data-layer marks to know which layer to highlight.

import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { Button, Container } from "@/components/ui";
import { layers } from "@/content/layers";
import { projectsByLayer } from "@/content/projects";
import { site } from "@/lib/site";
import { HeroStage } from "./HeroStage";
import { LayerSwatch } from "./LayerSwatch";

export function HeroStory() {
  return (
    <HeroStage>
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
                <p className="mt-5 text-lead text-muted">{layer.description}</p>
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
    </HeroStage>
  );
}
