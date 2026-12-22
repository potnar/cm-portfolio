import { cn } from "@/lib/utils";

import { ChapterRoute } from "./ChapterRoute";

type ChapterProps = {
  id: string;
  /** Short name on the rail beside the chapter. */
  label: string;
  title: string;
  intro?: string;
  className?: string;
  children: React.ReactNode;
};

/** One stop on the home page's route. On wide screens the rail on the left
    is a winding path with a runner dot that travels down it as the chapter
    scrolls by, while the chapter's name stays beside the dot; below lg the
    name sits on top with a plain marker. */
export function Chapter({
  id,
  label,
  title,
  intro,
  className,
  children,
}: ChapterProps) {
  const titleId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn(
        "chapter flex flex-col gap-x-14 gap-y-6 pb-section lg:flex-row",
        className,
      )}
    >
      <div className="chapter-rail relative shrink-0 border-l-2 border-border-strong pt-1 pl-6 lg:w-44 lg:border-l-0 lg:pl-14">
        <span
          aria-hidden
          className="absolute top-2 -left-[8px] size-3.5 rounded-full bg-line lg:hidden"
        />
        <ChapterRoute seed={id} />
        <p className="chapter-route-label font-semibold text-primary-bright">
          {label}
        </p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-10">
        <div className="flex max-w-3xl flex-col gap-4">
          <h2 id={titleId} className="text-heading-xl text-balance">
            {title}
          </h2>
          {intro && <p className="text-lead text-muted">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
