import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type BackLinkProps = {
  href?: string;
  children?: React.ReactNode;
  className?: string;
};

export function BackLink({
  href = "/#projekty",
  children = "Wszystkie projekty",
  className,
}: BackLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center gap-2 font-semibold text-muted transition-colors hover:text-foreground",
        className,
      )}
    >
      <ArrowLeft
        aria-hidden
        className="size-4 transition-transform group-hover:-translate-x-1 motion-reduce:transition-none"
      />
      {children}
    </Link>
  );
}
