import Link from "next/link";
import { site } from "@/lib/site";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button, Container } from "@/components/ui";

const nav = [
  { label: "O mnie", href: "/#o-mnie" },
  { label: "Projekty", href: "/#projekty" },
  { label: "Kontakt", href: "/#kontakt" },
];

export function SiteHeader() {
  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 border-b">
      <Container className="flex h-header items-center justify-between gap-6">
        <Link href="/" className="leading-tight whitespace-nowrap">
          <span className="block text-lg font-extrabold tracking-tight">
            {site.name}
          </span>
          <span className="block text-sm text-muted">{site.role}</span>
        </Link>
        <nav aria-label="Główna" className="hidden md:block">
          <ul className="flex items-center gap-9">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="font-medium text-muted transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {/* On phones the hero and the footer carry this action. */}
          <Button
            href={`mailto:${site.email}`}
            variant="outline"
            size="sm"
            className="hidden sm:inline-flex"
          >
            Napisz do mnie
          </Button>
        </div>
      </Container>
    </header>
  );
}
