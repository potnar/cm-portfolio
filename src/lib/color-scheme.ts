// The visitor's color scheme. The page follows the system setting until the
// visitor picks the other scheme with the toggle; that choice is stored and
// written to <meta name="color-scheme">, which the CSS follows.

export type Scheme = "light" | "dark";

export const STORAGE_KEY = "color-scheme";

/** Runs in <head> before the first paint, so a stored choice never flashes the
    other scheme. Keep it tiny and free of dependencies. */
export const schemeScript = `try{var s=localStorage.getItem("${STORAGE_KEY}");if(s==="light"||s==="dark")document.querySelector('meta[name="color-scheme"]').content=s}catch(e){}`;

const DARK_QUERY = "(prefers-color-scheme: dark)";

function meta() {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

function systemScheme(): Scheme {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/** The scheme the page renders in right now. */
export function renderedScheme(): Scheme {
  const content = meta()?.content;
  return content === "light" || content === "dark" ? content : systemScheme();
}

function apply(stored: Scheme | null) {
  const element = meta();
  if (element) element.content = stored ?? "light dark";
}

/** Switches to the opposite of what the visitor sees. Picking the scheme the
    system already uses clears the stored choice, so the page follows the
    system again instead of being pinned to it. */
export function toggleScheme() {
  const target: Scheme = renderedScheme() === "dark" ? "light" : "dark";
  const stored = target === systemScheme() ? null : target;
  try {
    if (stored) localStorage.setItem(STORAGE_KEY, stored);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Site data may be blocked; the switch still applies to this page.
  }
  apply(stored);
}

/** Calls onChange whenever the rendered scheme may have changed. */
export function subscribeScheme(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);

  const element = meta();
  const observer = new MutationObserver(onChange);
  if (element) observer.observe(element, { attributes: true });

  // A choice made in another tab applies here too.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    const value = event.newValue;
    apply(value === "light" || value === "dark" ? value : null);
  };
  window.addEventListener("storage", onStorage);

  return () => {
    query.removeEventListener("change", onChange);
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
  };
}
