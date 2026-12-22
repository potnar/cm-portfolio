"use client";

import { Moon, Sun } from "lucide-react";
import { toggleScheme } from "@/lib/color-scheme";

/** Both states are in the markup and CSS shows the one that matches the
    rendered scheme, so the button is right before hydration and when the
    system setting changes. */
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleScheme}
      className="inline-flex size-11 items-center justify-center rounded-md border-[1.5px] border-border-strong text-foreground transition-colors hover:border-foreground"
    >
      <span className="contents dark:hidden">
        <Sun aria-hidden className="size-5" />
        <span className="sr-only">Switch to the dark theme</span>
      </span>
      <span className="hidden dark:contents">
        <Moon aria-hidden className="size-5" />
        <span className="sr-only">Switch to the light theme</span>
      </span>
    </button>
  );
}
