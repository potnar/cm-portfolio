import type { Metadata } from "next";
import { ProjectCard } from "@/components/ProjectCard";
import { HeroStory } from "@/components/stack/HeroStory";
import { Container } from "@/components/ui";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <HeroStory />

      <section
        id="projekty"
        aria-labelledby="projects-title"
        className="relative"
      >
        <Container className="py-section">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h2 id="projects-title" className="text-heading-xl">
              Wybrane projekty
            </h2>
            <p className="max-w-md text-muted">
              Sześć aplikacji, od narzędzi do porządkowania danych po platformę
              crowdfundingową. Ikona przy każdej pokazuje, które warstwy
              obejmuje.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
