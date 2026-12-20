import type { Layer } from "@/content/layers";

/** The small colored square that stands for a layer in lists and legends.
    Pale and dark layers get an outline in their edge color. */
export function LayerSwatch({ layer }: { layer: Layer }) {
  const { light, dark } = layer.color;
  const outlined = layer.id === "motion" || layer.id === "data";
  const ring = "rgb(127 137 181 / 0.25)";
  return (
    <span
      aria-hidden
      className="size-3.5 shrink-0 rounded-sm bg-scheme outline-scheme"
      style={
        {
          "--light": light.top,
          "--dark": dark.top,
          "--ring-light": outlined ? light.edge : ring,
          "--ring-dark": outlined ? dark.edge : ring,
        } as React.CSSProperties
      }
    />
  );
}
