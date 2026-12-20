// The four layers of a web application, top to bottom. They drive the hero's
// 3D stack and the story beside it, the SVG fallback and the small layer
// glyph on each project.

import type { Scheme } from "@/lib/color-scheme";

export type LayerId = "motion" | "ui" | "api" | "data";

export type LayerColors = {
  top: string;
  left: string;
  right: string;
  edge: string;
  /** Below 1 for see-through plates, like the glass motion layer. */
  opacity: number;
};

export type Layer = {
  id: LayerId;
  name: string;
  /** What the owner builds on this layer; shown in the hero story. */
  description: string;
  tech: string[];
  /** Per color scheme: face colors for the SVG drawing (top, the face toward
      the viewer's left and the one toward the right) and the edge color of the
      3D plate, which glows in the dark scheme. The top color is the swatch. */
  color: Record<Scheme, LayerColors>;
};

export const layers: Layer[] = [
  {
    id: "motion",
    name: "Ruch i 3D",
    description:
      "Sceny 3D i animacje, które pokazują, jak coś działa, zamiast tylko zdobić stronę. Ta strona jest jednym z przykładów.",
    tech: ["Three.js", "React Three Fiber", "Framer Motion", "Unreal Engine"],
    color: {
      light: {
        top: "#f4f6ff",
        left: "#e4e9ff",
        right: "#d3dbff",
        edge: "#93a2ff",
        opacity: 0.78,
      },
      dark: {
        top: "#c9d2ff",
        left: "#aab6f5",
        right: "#8d9ae6",
        edge: "#8a9bff",
        opacity: 0.3,
      },
    },
  },
  {
    id: "ui",
    name: "Interfejs",
    description:
      "Komponenty i całe aplikacje w React i Next.js, pisane w TypeScripcie. Spójne, szybkie i czytelne na każdym ekranie.",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    color: {
      light: {
        top: "#2b44ff",
        left: "#2238d6",
        right: "#1a2db0",
        edge: "#1a2ba8",
        opacity: 1,
      },
      dark: {
        top: "#2e46f5",
        left: "#2538d0",
        right: "#1c2ca8",
        edge: "#8a9bff",
        opacity: 1,
      },
    },
  },
  {
    id: "api",
    name: "API",
    description:
      "Serwer, z którym rozmawia frontend: moduły w NestJS, uwierzytelnianie JWT, walidacja danych i dokumentacja w Swaggerze.",
    tech: ["Node.js", "NestJS", "JWT", "Swagger"],
    color: {
      light: {
        top: "#93a2ff",
        left: "#7f8ff0",
        right: "#6b7bdb",
        edge: "#6b7bdb",
        opacity: 1,
      },
      dark: {
        top: "#6f80f5",
        left: "#5d6ee0",
        right: "#4c5cc8",
        edge: "#b4bfff",
        opacity: 1,
      },
    },
  },
  {
    id: "data",
    name: "Dane",
    description:
      "Modele danych i zapytania w PostgreSQL przez Prisma, cache w Redisie i synchronizacja w czasie rzeczywistym w Firebase.",
    tech: ["PostgreSQL", "Prisma", "Redis", "Firebase"],
    color: {
      light: {
        top: "#1b2350",
        left: "#121940",
        right: "#0c1230",
        edge: "#0c1230",
        opacity: 1,
      },
      dark: {
        top: "#1a2150",
        left: "#141a40",
        right: "#0f1433",
        edge: "#3d55ff",
        opacity: 1,
      },
    },
  },
];

export const layerById = Object.fromEntries(
  layers.map((layer) => [layer.id, layer]),
) as Record<LayerId, Layer>;
