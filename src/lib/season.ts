// Seasonal effects: falling weather behind the page, weather resting on the
// filled buttons and tiles, and the same weather in the hero's 3D scene. The
// season follows the calendar unless the visitor picks one, and the visitor
// can turn the effects off (WCAG 2.2.2).
//
// The state lives on <html>, set by a head script before the first paint:
//   data-season         the season shown: spring, summer, autumn or winter
//   data-season-choice  "auto" (by the calendar) or the season picked
//   data-effects        "on" or "off"
// CSS keys off these attributes; scripts read them through this module.

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;
export type Season = (typeof SEASONS)[number];
export type SeasonChoice = Season | "auto";

/** Seasons whose effects are built. The others follow the calendar with
    nothing to show, and are not offered in the picker. */
export const READY_SEASONS = [
  "spring",
  "summer",
  "winter",
] as const satisfies Season[];

const CHOICE_KEY = "season";
const EFFECTS_KEY = "effects";
/** Before the seasons, a visitor could only turn the winter snow off. */
const LEGACY_SNOW_KEY = "snow";

/** The meteorological season of the northern hemisphere. */
export function calendarSeason(date = new Date()): Season {
  const month = date.getMonth();
  if (month < 2 || month > 10) return "winter";
  if (month < 5) return "spring";
  if (month < 8) return "summer";
  return "autumn";
}

/** Runs in <head> before the first paint, so a visitor who picked a season
    or turned the effects off never sees the wrong one flash. Keep it tiny and
    free of dependencies; it repeats calendarSeason. */
export const seasonScript = `(function(){var d=document.documentElement,m=new Date().getMonth(),s=m<2||m>10?"winter":m<5?"spring":m<8?"summer":"autumn",c="auto",e="on";try{var p=localStorage.getItem("${CHOICE_KEY}");if(/^(spring|summer|autumn|winter)$/.test(p)){s=p;c=p}if(localStorage.getItem("${EFFECTS_KEY}")==="off"||localStorage.getItem("${LEGACY_SNOW_KEY}")==="off")e="off"}catch(x){}d.dataset.season=s;d.dataset.seasonChoice=c;d.dataset.effects=e})()`;

const root = () => document.documentElement;

function isSeason(value: unknown): value is Season {
  return SEASONS.includes(value as Season);
}

/** The season on show, whether or not its effects are on. */
export function shownSeason(): Season {
  const value = root().dataset.season;
  return isSeason(value) ? value : calendarSeason();
}

export function seasonChoice(): SeasonChoice {
  const value = root().dataset.seasonChoice;
  return isSeason(value) ? value : "auto";
}

export function effectsOn() {
  return root().dataset.effects !== "off";
}

/** The season whose effects are playing, or null when they are off. */
export function activeSeason(): Season | null {
  return effectsOn() ? shownSeason() : null;
}

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Site data may be blocked; the choice still applies to this page.
  }
}

function applyChoice(choice: SeasonChoice) {
  root().dataset.seasonChoice = choice;
  root().dataset.season = choice === "auto" ? calendarSeason() : choice;
}

export function setSeasonChoice(choice: SeasonChoice) {
  store(CHOICE_KEY, choice === "auto" ? null : choice);
  applyChoice(choice);
}

export function setEffects(on: boolean) {
  store(EFFECTS_KEY, on ? null : "off");
  store(LEGACY_SNOW_KEY, null);
  root().dataset.effects = on ? "on" : "off";
}

/** Calls onChange whenever the season or the effects may have changed. */
export function subscribeSeason(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), {
    attributes: true,
    attributeFilter: ["data-season", "data-season-choice", "data-effects"],
  });

  // A choice made in another tab applies here too.
  const onStorage = (event: StorageEvent) => {
    if (event.key === CHOICE_KEY)
      applyChoice(isSeason(event.newValue) ? event.newValue : "auto");
    if (event.key === EFFECTS_KEY)
      root().dataset.effects = event.newValue === "off" ? "off" : "on";
  };
  window.addEventListener("storage", onStorage);

  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
  };
}
