import Link from "next/link";
import { SnowPile } from "@/components/SnowPile";
import { cn } from "@/lib/utils";

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-md font-bold transition-colors";

const variants = {
  primary:
    "bg-primary text-white shadow-[0_0_32px_-6px] shadow-primary hover:bg-primary-hover",
  outline:
    "border-[1.5px] border-border-strong text-foreground hover:border-foreground",
  quiet: "text-foreground hover:text-primary-bright",
  light: "bg-white text-band hover:bg-band-muted",
};

/** The filled variants carry snow in winter (see `.snow-cap` in globals.css). */
const snowy = new Set<keyof typeof variants>(["primary", "light"]);

const sizes = {
  sm: "min-h-11 px-5 text-base",
  md: "min-h-14 px-7 text-lg",
  bare: "min-h-11",
};

type ButtonProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
} & (
  | ({ href: string } & Omit<React.ComponentProps<"a">, "href" | "className">)
  | ({ href?: undefined } & Omit<React.ComponentProps<"button">, "className">)
);

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const snow = snowy.has(variant);
  const classes = cn(
    base,
    variants[variant],
    sizes[size],
    snow && "snow-cap",
    className,
  );
  const content = (
    <>
      {children}
      {snow && <SnowPile />}
    </>
  );

  if (props.href === undefined) {
    return (
      <button type="button" {...props} className={classes}>
        {content}
      </button>
    );
  }

  const { href, ...rest } = props;

  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} {...rest} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <a href={href} {...rest} className={classes}>
      {content}
    </a>
  );
}
