import type { Metadata } from "next";
import { Chapter } from "@/components/home/Chapter";
import { MarathonChart, RideChart } from "@/components/home/Charts";
import { Hero } from "@/components/home/Hero";
import { MeasureToggle } from "@/components/home/MeasureToggle";
import { Projects } from "@/components/home/Projects";
import { Container, Seasonal } from "@/components/ui";
import { career } from "@/content/career";
import { decisions, featuredDecision } from "@/content/decisions";
import { longestRide, marathon } from "@/content/off-the-clock";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const tile =
  "flex flex-col gap-5 rounded-lg border border-border bg-surface p-7 md:p-9";

export default function Home() {
  return (
    <>
      <Hero />

      <Container>
        <Chapter
          id="how-i-work"
          label="How I work"
          title="Decisions you can measure"
          intro="Every architectural decision on this site has a problem, a solution and a before and after. I bring the same habit to the teams I work with."
        >
          <Seasonal
            className={`${tile} grid items-center gap-x-14 gap-y-10 lg:grid-cols-2 md:p-10`}
          >
            <div className="flex flex-col gap-4">
              <h3 className="text-heading-lg">{featuredDecision.title}</h3>
              <p className="text-lg text-muted">{featuredDecision.text}</p>
            </div>
            <MeasureToggle />
          </Seasonal>
          <div className="grid gap-x-10 gap-y-8 md:grid-cols-3">
            {decisions.map((decision) => (
              <div
                key={decision.title}
                className="flex flex-col gap-2.5 border-t border-border-strong pt-5"
              >
                <h3 className="text-heading-md">{decision.title}</h3>
                <p className="text-muted">{decision.text}</p>
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter
          id="projects"
          label="Projects"
          title="Projects, told from the problem up"
        >
          <Projects />
        </Chapter>

        <Chapter id="career" label="Career" title="The road to architecture">
          <ol className="border-b border-border">
            {career.map((job) => (
              <li
                key={`${job.years} ${job.company}`}
                className="grid gap-x-8 gap-y-1.5 border-t border-border py-6 text-lg md:grid-cols-[minmax(0,10rem)_minmax(0,16rem)_minmax(0,1fr)]"
              >
                <span className="font-semibold text-primary-bright tabular-nums">
                  {job.years}
                </span>
                <span className="flex flex-col">
                  <span className="text-heading-md">{job.role}</span>
                  <span className="text-subtle">{job.company}</span>
                </span>
                {job.note && <span className="text-muted">{job.note}</span>}
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter
          id="off-the-clock"
          label="Off the clock"
          title="After hours, I still count the distance"
          intro="I run marathons and ride gravel. I analyse my own training with the same code I write at work."
        >
          <div className="grid gap-x-6 gap-y-12 lg:grid-cols-2">
            <Seasonal className={tile}>
              <p className="font-semibold text-primary-bright">
                Warsaw Marathon, {marathon.date}
              </p>
              <p className="text-title">Finished.</p>
              <p className="text-lg text-muted">
                The first half went to plan. In the second I walked wherever the
                bars drop, and I still crossed the line. Finishing what I start
                is a habit I bring to projects too.
              </p>
              <figure className="flex flex-col gap-2.5">
                <MarathonChart />
                <figcaption className="text-meta font-normal text-subtle">
                  Speed for every kilometre, from my watch via Strava. Taller is
                  faster.
                  {marathon.showTime && ` Finish time ${marathon.time}.`}
                </figcaption>
              </figure>
            </Seasonal>
            <Seasonal className={tile}>
              <p className="font-semibold text-primary-bright">
                Gravel, {longestRide.date}
              </p>
              <p className="text-title">
                {longestRide.distanceKm} km in a day.
              </p>
              <p className="text-lg text-muted">
                The last 50 km were mostly sand. It is one of{" "}
                {longestRide.rides} rides I have logged around Warsaw, on a{" "}
                {longestRide.bike}.
              </p>
              <figure className="flex flex-col gap-2.5">
                <RideChart />
                <figcaption className="text-meta font-normal text-subtle">
                  Elevation along the ride, {longestRide.climbM} m of climbing
                  in total.
                </figcaption>
              </figure>
            </Seasonal>
          </div>
          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            <div className="flex flex-col gap-2 border-t border-border-strong pt-5">
              <h3 className="text-heading-md">Games</h3>
              <p className="text-lg text-muted">
                I play FIFA, Diablo, The Witcher, GTA 6 and Overwatch.
              </p>
            </div>
            <div className="flex flex-col gap-2 border-t border-border-strong pt-5">
              <h3 className="text-heading-md">Football</h3>
              <p className="text-lg text-muted">
                I support Manchester United and Legia Warsaw, in good seasons
                and in hard ones.
              </p>
            </div>
          </div>
        </Chapter>
      </Container>
    </>
  );
}
