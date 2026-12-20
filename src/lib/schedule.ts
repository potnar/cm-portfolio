// Scheduling for work the first paint does not need, such as starting a WebGL
// scene. Browser only.

/** The Prioritized Task Scheduling API, which TypeScript's DOM types lack. */
type Scheduler = {
  postTask(
    callback: () => void,
    options?: { priority?: "background"; signal?: AbortSignal },
  ): Promise<void>;
};

/** Events that show a visitor is using the page. pointermove covers a mouse
    that only hovers; the rest cover touch, scrolling and the keyboard. */
const INTERACTIONS = [
  "pointermove",
  "pointerdown",
  "touchstart",
  "wheel",
  "scroll",
  "keydown",
] as const;

/** Queues a task behind everything more urgent: postTask at background
    priority where supported (Chromium, Firefox), then requestIdleCallback,
    then a macrotask. */
function postBackgroundTask(task: () => void, signal: AbortSignal) {
  const scheduler = (globalThis as { scheduler?: Scheduler }).scheduler;
  if (scheduler?.postTask) {
    // An aborted signal rejects the promise; that is the cancellation.
    scheduler
      .postTask(task, { priority: "background", signal })
      .catch(() => {});
    return;
  }
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(task, { timeout: 1000 });
    signal.addEventListener("abort", () => cancelIdleCallback(id));
    return;
  }
  const id = setTimeout(task, 0);
  signal.addEventListener("abort", () => clearTimeout(id));
}

/** Resolves once the page has fired load. */
function whenLoaded(signal: AbortSignal, then: () => void) {
  if (document.readyState === "complete") then();
  else window.addEventListener("load", then, { once: true, signal });
}

/** Runs heavy, optional work only for a visitor who is using the page: after
    load, at their first interaction, in a background task so that the
    interaction itself still paints at once. A visit that never interacts,
    such as a lab audit, never pays for it. Aborting the signal cancels it. */
export function runAfterFirstInteraction(
  task: () => void,
  signal: AbortSignal,
) {
  whenLoaded(signal, () => {
    const waiting = new AbortController();
    signal.addEventListener("abort", () => waiting.abort(), { once: true });

    const start = () => {
      if (waiting.signal.aborted) return;
      waiting.abort();
      postBackgroundTask(task, signal);
    };
    const listen = { once: true, passive: true, signal: waiting.signal };
    for (const type of INTERACTIONS)
      window.addEventListener(type, start, listen);
  });
}
