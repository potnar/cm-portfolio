import { SnowPile } from "@/components/SnowPile";
import { cn } from "@/lib/utils";

type SnowyOwnProps<T extends React.ElementType> = {
  /** The element or component to render. Defaults to a `div`. */
  as?: T;
  /** A button gets short icicles and a firm shake; a tile, which is far
      wider, gets longer icicles and a gentle one. */
  kind?: "button" | "tile";
  /** Render the element without snow, for variants that do not carry it. */
  snow?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export type SnowyProps<T extends React.ElementType> = SnowyOwnProps<T> &
  Omit<React.ComponentPropsWithoutRef<T>, keyof SnowyOwnProps<T>>;

/** An element that collects winter snow: it piles up on top where flakes
    land, icicles hang below, and hovering or focusing it shakes it all off
    (see `.snow-cap` in globals.css and src/lib/snow-pile.ts). Out of season,
    or with the snow turned off, it renders as the plain element.

    The snow sits outside the element's box, so the element must not clip
    its overflow: clip inner parts (a cover image) instead. */
export function Snowy<T extends React.ElementType = "div">({
  as,
  kind = "tile",
  snow = true,
  className,
  children,
  ...props
}: SnowyProps<T>) {
  // Props are checked against `as` in SnowyProps; here only the ones this
  // component adds matter.
  const Tag = (as ?? "div") as React.ElementType<{
    className?: string;
    children?: React.ReactNode;
  }>;

  if (
    snow &&
    process.env.NODE_ENV !== "production" &&
    /(^|\s)overflow-(hidden|clip)(\s|$)/.test(className ?? "")
  ) {
    console.warn(
      `Snowy: "${className}" clips its overflow, which cuts off the snow on top and the icicles below.`,
    );
  }

  return (
    <Tag
      {...props}
      className={cn(
        snow && ["snow-cap relative", kind === "tile" && "snow-tile"],
        className,
      )}
    >
      {children}
      {snow && <SnowPile />}
    </Tag>
  );
}
