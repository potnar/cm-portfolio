"use client";

import { useState } from "react";
import { featuredDecision } from "@/content/decisions";

/** The featured decision's numbers, before and after, with bars that slide
    between the two. */
export function MeasureToggle() {
  const [after, setAfter] = useState(true);
  const { metrics, source } = featuredDecision;

  return (
    <div className="flex flex-col gap-7">
      <div role="group" aria-label="Show measurement" className="flex gap-2">
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={after === value}
            onClick={() => setAfter(value)}
            className="min-h-11 rounded-full border border-border-strong px-5 font-semibold text-muted transition-colors hover:text-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {value ? "After" : "Before"}
          </button>
        ))}
      </div>
      <dl className="flex flex-col gap-7" aria-live="polite">
        {metrics.map((metric, index) => {
          const value = after ? metric.after : metric.before;
          return (
            <div key={metric.label} className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-muted">{metric.label}</dt>
                <dd className="text-[2.75rem] leading-none font-extrabold tracking-tight tabular-nums">
                  {value}
                  {metric.unit}
                </dd>
              </div>
              <div
                aria-hidden
                className="h-2.5 overflow-hidden rounded-full bg-border"
              >
                <div
                  className={
                    "h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(.65,0,.25,1)] motion-reduce:transition-none " +
                    (index === 0 ? "bg-line" : "bg-second")
                  }
                  style={{
                    width: `${Math.max(3, (value / metric.max) * 100)}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </dl>
      <p className="text-meta font-normal text-subtle">{source}</p>
    </div>
  );
}
