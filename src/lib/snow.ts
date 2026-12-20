// Winter snow: falling flakes behind the page and caps of snow on the filled
// buttons, all drawn in CSS. It shows from December to February, and the
// visitor can turn it off. The state lives in <html data-snow>: absent out of
// season, "on" or "off" in season. CSS keys off that attribute.

export type SnowState = "on" | "off";

const STORAGE_KEY = "snow";

/** Runs in <head> before the first paint, so a visitor who turned the snow
    off never sees it flash. Keep it tiny and free of dependencies. */
export const snowScript = `(function(){var m=new Date().getMonth();if(m>1&&m<11)return;var s="on";try{if(localStorage.getItem("${STORAGE_KEY}")==="off")s="off"}catch(e){}document.documentElement.dataset.snow=s})()`;

/** The snow state right now, or null out of season. */
export function snowState(): SnowState | null {
  const value = document.documentElement.dataset.snow;
  return value === "on" || value === "off" ? value : null;
}

function apply(state: SnowState) {
  // Out of season there is nothing to switch.
  if (snowState() === null) return;
  document.documentElement.dataset.snow = state;
}

export function toggleSnow() {
  const next: SnowState = snowState() === "on" ? "off" : "on";
  try {
    if (next === "off") localStorage.setItem(STORAGE_KEY, "off");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Site data may be blocked; the switch still applies to this page.
  }
  apply(next);
}

/** Calls onChange whenever the snow state may have changed. */
export function subscribeSnow(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-snow"],
  });

  // A choice made in another tab applies here too.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY)
      apply(event.newValue === "off" ? "off" : "on");
  };
  window.addEventListener("storage", onStorage);

  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
  };
}
