import Link from "next/link";
import { cn } from "@/lib/utils";
import { Seasonal } from "./Seasonal";

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-md font-bold transition-colors";

const variants = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  outline:
    "border-[1.5px] border-border-strong text-foreground hover:border-foreground",
  quiet: "text-foreground hover:text-primary-bright",
  ink: "bg-band-foreground text-band hover:bg-band-muted",
};

/** The filled variants carry the season's weather (see `Seasonal`). */
const seasonalVariants = new Set<keyof typeof variants>(["primary", "ink"]);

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
  const seasonal = {
    kind: "button",
    seasonal: seasonalVariants.has(variant),
    className: cn(base, variants[variant], sizes[size], className),
  } as const;

  if (props.href === undefined) {
    return (
      <Seasonal as="button" type="button" {...props} {...seasonal}>
        {children}
      </Seasonal>
    );
  }

  const { href, ...rest } = props;

  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Seasonal as={Link} href={href} {...rest} {...seasonal}>
        {children}
      </Seasonal>
    );
  }

  return (
    <Seasonal as="a" href={href} {...rest} {...seasonal}>
      {children}
    </Seasonal>
  );
}
