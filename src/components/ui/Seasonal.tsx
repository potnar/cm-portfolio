import { SnowPile } from "@/components/SnowPile";
import { cn } from "@/lib/utils";
import { SpringBlossoms } from "./SpringBlossoms";
import { SummerFireflies } from "./SummerFireflies";

type SeasonalOwnProps<T extends React.ElementType> = {
  /** The element or component to render. Defaults to a `div`. */
  as?: T;
  /** A button gets short icicles and a firm shake; a tile, which is far
      wider, gets longer icicles and a gentle one. */
  kind?: "button" | "tile";
  /** Render the element without seasonal weather, for variants that do not
      carry it. */
  seasonal?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export type SeasonalProps<T extends React.ElementType> = SeasonalOwnProps<T> &
  Omit<React.ComponentPropsWithoutRef<T>, keyof SeasonalOwnProps<T>>;

/** An element that wears the season on top, which hovering or focusing it
    changes (`.season-cap` in globals.css):
    - winter: snow piles up where flakes land and icicles hang below
      (src/lib/snow-pile.ts);
    - spring: cherry buds on the top edge open into blossoms and close
      again afterwards (SpringBlossoms);
    - summer: fireflies rest on the top edge and rise to wander above it
      (SummerFireflies).
    With the effects off, it renders as the plain element.

    The weather sits outside the element's box, so the element must not clip
    its overflow: clip inner parts (a cover image) instead. */
export function Seasonal<T extends React.ElementType = "div">({
  as,
  kind = "tile",
  seasonal = true,
  className,
  children,
  ...props
}: SeasonalProps<T>) {
  // Props are checked against `as` in SeasonalProps; here only the ones this
  // component adds matter.
  const Tag = (as ?? "div") as React.ElementType<{
    className?: string;
    children?: React.ReactNode;
  }>;

  if (
    seasonal &&
    process.env.NODE_ENV !== "production" &&
    /(^|\s)overflow-(hidden|clip)(\s|$)/.test(className ?? "")
  ) {
    console.warn(
      `Seasonal: "${className}" clips its overflow, which cuts off the weather on top and the icicles below.`,
    );
  }

  return (
    <Tag
      {...props}
      className={cn(
        seasonal && ["season-cap relative", kind === "tile" && "season-tile"],
        className,
      )}
    >
      {children}
      {seasonal && (
        <>
          <SnowPile />
          <SpringBlossoms kind={kind} />
          <SummerFireflies kind={kind} />
        </>
      )}
    </Tag>
  );
}
