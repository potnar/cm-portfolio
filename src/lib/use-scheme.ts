import { useSyncExternalStore } from "react";
import { renderedScheme, subscribeScheme, type Scheme } from "./color-scheme";

/** The rendered color scheme, kept current. Before hydration it reports
    "dark", the scheme the 3D scene was designed in first. */
export function useScheme(): Scheme {
  return useSyncExternalStore(subscribeScheme, renderedScheme, () => "dark");
}
