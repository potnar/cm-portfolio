import { site } from "@/lib/site";
import { Button, Container } from "@/components/ui";

export function SiteFooter() {
  return (
    <footer
      id="contact"
      className="bg-band text-band-foreground [--color-primary-bright:var(--color-band-foreground)]"
    >
      <Container className="flex flex-wrap items-end justify-between gap-x-12 gap-y-10 py-section">
        <div>
          <h2 className="text-display text-balance">
            Looking for someone to lead your frontend?
          </h2>
          <p className="mt-8">
            <a
              href={`mailto:${site.email}`}
              className="text-xl font-semibold underline decoration-band-muted underline-offset-[6px] transition-colors hover:decoration-band-foreground md:text-3xl"
            >
              {site.email}
            </a>
          </p>
          <p className="mt-3">
            <a
              href={site.phone.href}
              className="text-lg text-band-muted transition-colors hover:text-band-foreground"
            >
              {site.phone.display}
            </a>
          </p>
        </div>
        <Button href={`mailto:${site.email}`} variant="ink">
          Send an email
        </Button>
      </Container>
      <div className="border-t border-band-border">
        <Container className="flex min-h-20 flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4 text-band-muted">
          <p>© 2026 {site.name}</p>
          <ul className="flex gap-7">
            <li>
              <a
                href={site.github}
                className="transition-colors hover:text-band-foreground"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href={site.linkedin}
                className="transition-colors hover:text-band-foreground"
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
