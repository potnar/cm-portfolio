import { useEffect, useRef, type RefObject } from "react";

/** Scroll progress through the element, 0 at its top and 1 when its end
    reaches the bottom of the screen. Kept in a ref, not state: it changes
    every frame, and readers such as a WebGL loop poll it. */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const progress = useRef(0);
  useEffect(() => {
    const update = () => {
      const element = ref.current;
      if (!element) return;
      const box = element.getBoundingClientRect();
      const length = box.height - window.innerHeight;
      progress.current =
        length > 0 ? Math.min(Math.max(-box.top / length, 0), 1) : 0;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref]);
  return progress;
}
