import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { projects } from "@/content/projects";

/** The featured project told as problem and architecture, then the rest as
    a list of rows. */
export function Projects() {
  const [featured, ...rest] = projects;
  return (
    <>
      <article className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-2">
        {featured.cover && (
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            <Image
              src={featured.cover.src}
              alt={featured.cover.alt}
              width={1440}
              height={900}
              sizes="(min-width: 64rem) 40vw, 100vw"
              className="aspect-[16/10] h-auto w-full object-cover object-top"
            />
          </div>
        )}
        <div className="flex flex-col gap-5">
          <h3 className="text-heading-lg">{featured.name}</h3>
          {featured.story && (
            <dl className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-5 gap-y-3.5 text-lg">
              <dt className="text-subtle">Problem</dt>
              <dd className="text-muted">{featured.story.problem}</dd>
              <dt className="text-subtle">Architecture</dt>
              <dd className="text-muted">{featured.story.architecture}</dd>
            </dl>
          )}
          <Link
            href={`/projects/${featured.slug}`}
            className="group inline-flex min-h-11 items-center gap-2 self-start font-semibold text-primary-bright"
          >
            Read the {featured.name} case study
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </Link>
        </div>
      </article>

      <ul className="border-b border-border">
        {rest.map((project) => (
          <li key={project.slug} className="border-t border-border">
            <Link
              href={`/projects/${project.slug}`}
              className="grid gap-x-8 gap-y-1.5 rounded-md py-6 transition-[background-color,padding] duration-300 hover:bg-surface hover:px-4 focus-visible:bg-surface focus-visible:px-4 motion-reduce:transition-none md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_minmax(0,16rem)] md:items-baseline"
            >
              <span className="text-heading-md">{project.name}</span>
              <span className="text-muted">{project.summary}</span>
              <span className="text-meta text-subtle">
                {project.cardTech.join(", ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
