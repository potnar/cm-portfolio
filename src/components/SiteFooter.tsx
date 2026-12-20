import { site } from "@/lib/site";
import { Button, Container } from "@/components/ui";

export function SiteFooter() {
  return (
    <footer
      id="kontakt"
      className="bg-band text-band-foreground [--color-primary-bright:#ffffff]"
    >
      <Container className="flex flex-wrap items-end justify-between gap-x-12 gap-y-10 py-section">
        <div>
          <h2 className="text-display text-balance">Gotowy na rozmowę?</h2>
          <p className="mt-8">
            <a
              href={`mailto:${site.email}`}
              className="text-xl font-semibold underline decoration-band-muted underline-offset-[6px] transition-colors hover:decoration-white md:text-3xl"
            >
              {site.email}
            </a>
          </p>
          <p className="mt-3">
            <a
              href={site.phone.href}
              className="text-lg text-band-muted transition-colors hover:text-white"
            >
              {site.phone.display}
            </a>
          </p>
        </div>
        <Button href={`mailto:${site.email}`} variant="light">
          Napisz do mnie
        </Button>
      </Container>
      <div className="border-t border-band-border">
        <Container className="flex min-h-20 flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4 text-band-muted">
          <p>© 2026 {site.name}</p>
          <ul className="flex gap-7">
            <li>
              <a
                href={site.github}
                className="transition-colors hover:text-white"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href={site.linkedin}
                className="transition-colors hover:text-white"
              >
                LinkedIn
              </a>
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
