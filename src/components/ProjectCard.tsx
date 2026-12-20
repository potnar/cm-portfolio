import Image from "next/image";
import Link from "next/link";
import { layers } from "@/content/layers";
import type { Project } from "@/content/projects";
import { StackDiagram } from "@/components/stack/StackDiagram";

export function projectLayers(project: Project) {
  return layers.filter((layer) => project.stack[layer.id]?.length);
}

export function ProjectCard({ project }: { project: Project }) {
  const covered = projectLayers(project);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-surface outline-offset-4 transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-primary-bright">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-primary-soft">
        {project.cover ? (
          <Image
            src={project.cover.src}
            alt={project.cover.alt}
            fill
            sizes="(min-width: 80rem) 33vw, (min-width: 48rem) 50vw, 100vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <StackDiagram
            variant="glyph"
            active={covered.map((layer) => layer.id)}
            className="absolute inset-0 m-auto h-3/4"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-heading-md">
          <Link
            href={`/projects/${project.slug}`}
            className="transition-colors after:absolute after:inset-0 focus-visible:outline-none group-hover:text-primary-bright"
          >
            {project.name}
          </Link>
        </h3>
        <p className="mt-2 text-muted">{project.summary}</p>
        <div className="mt-auto flex items-center gap-3 pt-6">
          <StackDiagram
            variant="glyph"
            active={covered.map((layer) => layer.id)}
            label={`Warstwy: ${covered.map((layer) => layer.name).join(", ")}`}
            className="h-9 w-auto shrink-0"
          />
          <p className="text-meta">{project.cardTech.join(", ")}</p>
        </div>
      </div>
    </article>
  );
}
