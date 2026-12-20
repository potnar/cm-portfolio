"use client";

import { Snowflake } from "lucide-react";
import { useSyncExternalStore } from "react";
import { snowState, subscribeSnow, toggleSnow } from "@/lib/snow";

/** Turns the winter snow on and off. CSS hides the button out of season, so
    it never appears without snow to switch. */
export function SnowToggle() {
  const state = useSyncExternalStore(subscribeSnow, snowState, () => null);

  return (
    <button
      type="button"
      onClick={toggleSnow}
      aria-pressed={state === "on"}
      className="hidden size-11 items-center justify-center rounded-md border-[1.5px] border-border-strong text-muted transition-colors hover:border-foreground aria-pressed:text-primary-bright winter:inline-flex"
    >
      <Snowflake aria-hidden className="size-5" />
      <span className="sr-only">Padający śnieg</span>
    </button>
  );
}
