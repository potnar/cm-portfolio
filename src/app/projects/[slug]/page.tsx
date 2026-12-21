import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { LayerSwatch } from "@/components/stack/LayerSwatch";
import { StackDiagram } from "@/components/stack/StackDiagram";
import { BackLink, Button, Container, Snowy } from "@/components/ui";
import { getProject, projectLayers, projects } from "@/content/projects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const covered = projectLayers(project);

  return (
    <article>
      <Container className="pt-6 pb-section-sm">
        <BackLink />
        <div className="mt-8 grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            <h1 className="text-title text-balance">{project.name}</h1>
            <p className="mt-6 max-w-2xl text-lead text-muted">
              {project.intro}
            </p>
            {project.links.length > 0 && (
              <div className="mt-9 flex flex-wrap gap-4">
                {project.links.map((link, i) => (
                  <Button
                    key={link.href}
                    href={link.href}
                    variant={i === 0 ? "primary" : "outline"}
                    size="sm"
                  >
                    {link.label}
                    <ArrowUpRight aria-hidden className="size-4" />
                  </Button>
                ))}
              </div>
            )}
          </div>

          <Snowy
            as="aside"
            aria-labelledby="stack-title"
            className="rounded-lg border border-border bg-surface p-6"
          >
            <div className="flex items-start justify-between gap-6">
              <h2 id="stack-title" className="text-heading-sm">
                Warstwy i technologie
              </h2>
              <StackDiagram
                variant="glyph"
                active={covered.map((layer) => layer.id)}
                className="h-16 w-auto shrink-0"
              />
            </div>
            <dl className="mt-3 divide-y divide-border">
              {covered.map((layer) => (
                <div key={layer.id} className="py-3">
                  <dt className="flex items-center gap-2.5 font-bold">
                    <LayerSwatch layer={layer} />
                    {layer.name}
                  </dt>
                  <dd className="mt-1 pl-6 text-muted">
                    {project.stack[layer.id]?.join(", ")}
                  </dd>
                </div>
              ))}
            </dl>
          </Snowy>
        </div>
      </Container>

      {project.cover && (
        <Container>
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            <Image
              src={project.cover.src}
              alt={project.cover.alt}
              width={1440}
              height={900}
              sizes="(min-width: 82.5rem) 77.5rem, 100vw"
              className="h-auto w-full"
              preload
            />
          </div>
        </Container>
      )}

      <Container className="py-section">
        {project.highlights.length > 0 && (
          <section aria-labelledby="highlights-title">
            <h2 id="highlights-title" className="text-heading-xl">
              Najważniejsze elementy
            </h2>
            <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {project.highlights.map((item) => (
                <div key={item.title} className="border-t border-border pt-5">
                  <dt className="text-heading-sm">{item.title}</dt>
                  <dd className="mt-2 text-muted">{item.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {project.checklist && (
          <section
            aria-labelledby="checklist-title"
            className="mt-section-sm first:mt-0"
          >
            <h2 id="checklist-title" className="text-heading-xl">
              {project.checklist.title}
            </h2>
            <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
              {project.checklist.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 border-t border-border py-4"
                >
                  <Check
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-primary-bright"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.note && (
          <Snowy
            as="section"
            className="mt-section-sm rounded-lg border border-primary/40 bg-primary-soft p-8 md:p-12"
          >
            <h2 className="text-heading-lg">{project.note.title}</h2>
            <p className="mt-4 max-w-2xl text-lead">{project.note.text}</p>
          </Snowy>
        )}
      </Container>

      <Container className="pb-section">
        <Link
          href={`/projects/${next.slug}`}
          className="group block border-t-2 border-foreground pt-6"
        >
          <span className="font-semibold text-muted">Następny projekt</span>
          <span className="mt-2 flex items-center justify-between gap-6 text-heading-xl transition-colors group-hover:text-primary-bright">
            {next.name}
            <ArrowRight
              aria-hidden
              className="size-8 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </span>
        </Link>
      </Container>
    </article>
  );
}
