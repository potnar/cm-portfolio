// The layers of a web application, top to bottom. Project pages group their
// technologies by layer.

export type LayerId = "motion" | "ui" | "api" | "data";

export const layers: { id: LayerId; name: string }[] = [
  { id: "motion", name: "Motion and 3D" },
  { id: "ui", name: "Interface" },
  { id: "api", name: "API" },
  { id: "data", name: "Data" },
];
