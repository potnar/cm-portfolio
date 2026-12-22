import Link from "next/link";
import { site } from "@/lib/site";
import { SeasonPicker } from "@/components/SeasonPicker";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button, Container } from "@/components/ui";

const nav = [
  { label: "How I work", href: "/#how-i-work" },
  { label: "Projects", href: "/#projects" },
  { label: "Career", href: "/#career" },
  { label: "Off the clock", href: "/#off-the-clock" },
];

export function SiteHeader() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 border-b">
      <Container className="flex h-header items-center justify-between gap-4 lg:gap-6">
        <Link href="/" className="leading-tight whitespace-nowrap">
          <span className="block text-lg font-extrabold tracking-tight">
            {site.name}
          </span>
          <span className="block text-sm text-muted">{site.role}</span>
        </Link>
        {/* From lg only: below that the English labels wrap beside both
            toggles and the contact button, and the page reads top to bottom. */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-6 xl:gap-9">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="font-medium whitespace-nowrap text-muted transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <SeasonPicker />
          <ThemeToggle />
          {/* On phones the hero and the footer carry this action. */}
          <Button
            href={`mailto:${site.email}`}
            size="sm"
            className="hidden sm:inline-flex"
          >
            Get in touch
          </Button>
        </div>
      </Container>
    </header>
  );
}
