import { HeroScene } from "@/components/hero/HeroScene";
import { Button, Container } from "@/components/ui";

/** The opening screen: who I am beside the 3D terrain, the route the rest of
    the page follows. On wide screens the scene fills the right of the hero
    behind the text; below lg it sits above the text. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative">
      <Container className="relative flex flex-col justify-center pb-section-sm lg:min-h-[calc(100svh-var(--spacing-header))] lg:pt-6">
        <HeroScene className="-mx-gutter -mb-4 h-[16rem] sm:h-[24rem] lg:absolute lg:inset-y-0 lg:right-0 lg:left-[52%] 2xl:left-[40%] lg:mx-0 lg:h-auto" />
        <div className="relative flex max-w-2xl flex-col gap-7">
          <p className="text-lg font-semibold text-primary-bright">
            Lead frontend architect, 8 years building for the web
          </p>
          <h1 id="hero-title" className="text-display text-balance">
            Frontend built for the long run.
          </h1>
          <p className="max-w-xl text-lead text-pretty text-muted">
            I design web application architecture that teams can grow for years
            and users get in a fraction of a second. Right now I am moving the
            DOZ online pharmacy from a legacy stack to Next.js.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button href="#how-i-work">See how I work</Button>
            <Button href="#contact" variant="quiet" size="bare">
              Get in touch
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
