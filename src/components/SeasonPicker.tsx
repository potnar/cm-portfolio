"use client";

import { Flower2, Leaf, Snowflake, Sun } from "lucide-react";
import { useId, useSyncExternalStore } from "react";
import {
  calendarSeason,
  effectsOn,
  READY_SEASONS,
  type Season,
  type SeasonChoice,
  seasonChoice,
  setEffects,
  setSeasonChoice,
  subscribeSeason,
} from "@/lib/season";

const ICONS = { spring: Flower2, summer: Sun, autumn: Leaf, winter: Snowflake };
/** Written out in full, so Tailwind finds the classes. */
const SHOW_WHEN: Record<Season, string> = {
  spring: "[:root[data-season=spring]_&]:block",
  summer: "[:root[data-season=summer]_&]:block",
  autumn: "[:root[data-season=autumn]_&]:block",
  winter: "[:root[data-season=winter]_&]:block",
};
const NAMES: Record<Season, string> = {
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
};

/** Picks the season whose effects the site shows, or turns them off (WCAG
    2.2.2). The button's icon is the season on <html data-season>, chosen in
    CSS, so it is right before hydration. The panel is a popover of native
    form controls rather than an ARIA menu: Tab moves into it, arrow keys
    move between the seasons and Escape closes it. */
export function SeasonPicker() {
  const id = useId();
  const choice = useSyncExternalStore<SeasonChoice>(
    subscribeSeason,
    seasonChoice,
    () => "auto",
  );
  const on = useSyncExternalStore(subscribeSeason, effectsOn, () => true);
  // The pages are prerendered, so the calendar is read in the browser.
  const now = useSyncExternalStore(subscribeSeason, calendarSeason, () => null);

  const options: { value: SeasonChoice; label: string }[] = [
    {
      value: "auto",
      label: now
        ? `By the calendar (${NAMES[now].toLowerCase()})`
        : "By the calendar",
    },
    ...READY_SEASONS.map((season) => ({
      value: season,
      label: NAMES[season],
    })),
  ];

  return (
    <>
      <button
        type="button"
        popoverTarget={`${id}-panel`}
        className="inline-flex size-11 items-center justify-center rounded-md border-[1.5px] border-border-strong text-muted transition-colors hover:border-foreground [:root[data-effects=on]_&]:text-primary-bright"
      >
        {(Object.keys(ICONS) as Season[]).map((season) => {
          const Icon = ICONS[season];
          return (
            <Icon
              key={season}
              aria-hidden
              className={`hidden size-5 ${SHOW_WHEN[season]}`}
            />
          );
        })}
        <span className="sr-only">Seasonal effects</span>
      </button>
      <div
        id={`${id}-panel`}
        popover="auto"
        className="season-panel w-72 rounded-lg border border-border bg-surface p-5 text-foreground shadow-lg shadow-foreground/10"
      >
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-2 font-semibold">Season</legend>
          {options.map(({ value, label }) => (
            <label
              key={value}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-surface-raised"
            >
              <input
                type="radio"
                name={`${id}-season`}
                value={value}
                checked={choice === value}
                onChange={() => setSeasonChoice(value)}
                className="size-4 accent-primary-bright"
              />
              {label}
            </label>
          ))}
        </fieldset>
        <hr className="my-3 border-border" />
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-surface-raised">
          <input
            type="checkbox"
            checked={on}
            onChange={(event) => setEffects(event.target.checked)}
            className="size-4 accent-primary-bright"
          />
          Show seasonal effects
        </label>
      </div>
    </>
  );
}
