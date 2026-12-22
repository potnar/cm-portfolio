import { layers, type LayerId } from "./layers";

export type Project = {
  slug: string;
  name: string;
  /** One sentence for the home page list and the meta description. */
  summary: string;
  /** Opening paragraph of the project page. */
  intro: string;
  /** The featured project's story on the home page. */
  story?: { problem: string; architecture: string };
  /** Technologies grouped by the layer of the app they belong to. */
  stack: Partial<Record<LayerId, string[]>>;
  /** The short list shown in the home page list. */
  cardTech: string[];
  cover?: { src: string; alt: string };
  highlights: { title: string; text: string }[];
  checklist?: { title: string; items: string[] };
  note?: { title: string; text: string };
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "stridestack",
    name: "StrideStack",
    summary:
      "A fitness platform that reads .FIT files from Suunto watches and Strava and tracks health metrics.",
    intro:
      "A platform for tracking sports and health progress. StrideStack brings data from many sources together, so training and body metrics can be analysed in one clear place.",
    story: {
      problem:
        "Workouts from a Suunto watch and from Strava live in different places and formats.",
      architecture:
        "Next.js, Prisma and PostgreSQL, its own .FIT file reader and a PWA for the phone.",
    },
    stack: {
      ui: ["Next.js", "PWA", "Mapbox"],
      data: ["Prisma", "PostgreSQL"],
    },
    cardTech: ["Next.js", "Prisma", "PostgreSQL", "PWA"],
    cover: {
      src: "/projects/stridestack.webp",
      alt: "The progress screen in StrideStack",
    },
    highlights: [
      {
        title: ".FIT file parsing",
        text: "Its own .FIT parser imports data straight from Suunto and Garmin devices and from Strava.",
      },
      {
        title: "Health metrics",
        text: "Body weight, BMI and other health metrics with trend charts.",
      },
      {
        title: "Route analysis",
        text: "GPS visualisation and pace analysis on Mapbox maps.",
      },
      {
        title: "Dashboard",
        text: "A personal view with the latest stats and achievements.",
      },
      {
        title: "PWA",
        text: "The app installs on a phone and works offline.",
      },
    ],
    note: {
      title: "Technology and performance",
      text: "The system runs on Next.js 15, Prisma ORM and PostgreSQL. Binary .FIT files go through optimised algorithms that process the data quickly on both the client and the server.",
    },
    links: [
      { label: "Open the demo", href: "https://stridestack.vercel.app" },
      {
        label: "Code on GitHub",
        href: "https://github.com/potnar/stridestack",
      },
    ],
  },
  {
    slug: "data-janitor",
    name: "Data Janitor",
    summary: "Cleans and reshapes CSV and Excel data with automatic rules.",
    intro:
      "A tool that automates cleaning and transforming data. Data Janitor turns chaos into ordered information and saves hours of tedious manual work.",
    stack: {
      ui: ["React", "TypeScript"],
      data: ["CSV and Excel parsing in the browser"],
    },
    cardTech: ["React", "TypeScript"],
    cover: {
      src: "/projects/data-janitor.webp",
      alt: "The file import screen in Data Janitor",
    },
    highlights: [
      {
        title: "CSV and Excel import",
        text: "Fast import and preview of large data sets from spreadsheets.",
      },
      {
        title: "Automatic rules",
        text: "Repair rules applied to thousands of records at once with one click.",
      },
      {
        title: "Standardisation",
        text: "Unifies the formats of dates, phone numbers and email addresses.",
      },
      {
        title: "Deduplication",
        text: "Finds and merges duplicate entries.",
      },
      {
        title: "Export",
        text: "Clean data to download in a ready-to-use format.",
      },
    ],
    note: {
      title: "The data stays in the browser",
      text: "The app processes files locally, in the browser, so it is fast and the data never reaches a server.",
    },
    links: [
      { label: "Open the demo", href: "https://data-janitor-pl.vercel.app" },
      {
        label: "Code on GitHub",
        href: "https://github.com/potnar/data-janitor",
      },
    ],
  },
  {
    slug: "utm-architect",
    name: "UTM Architect",
    summary: "Builds and validates tracking links for marketing campaigns.",
    intro:
      "A tool for managing marketing campaign links. UTM Architect generates, catalogues and validates tracking parameters quickly, so analytics data stays consistent.",
    stack: {
      ui: ["React", "Vite"],
      data: ["Local Storage"],
    },
    cardTech: ["React", "Vite"],
    cover: {
      src: "/projects/utm-architect.webp",
      alt: "The campaign parameters form in UTM Architect",
    },
    highlights: [
      {
        title: "Precise tracking",
        text: "Templates and live validation remove mistakes in campaign names.",
      },
      {
        title: "Easy sharing",
        text: "A finished link can be copied at once or turned into a QR code for print.",
      },
      {
        title: "Generator",
        text: "A simple interface for building links with UTM parameters.",
      },
      {
        title: "History",
        text: "Generated links are kept in the browser's local history.",
      },
      {
        title: "Templates",
        text: "Parameter sets for recurring campaigns.",
      },
    ],
    note: {
      title: "Marketing and technology",
      text: "A tool for marketers who need a reliable, fast way to keep their ad links in order.",
    },
    links: [
      { label: "Open the demo", href: "https://utm-architect-app.vercel.app" },
      {
        label: "Code on GitHub",
        href: "https://github.com/potnar/utm-architect",
      },
    ],
  },
  {
    slug: "nestjs-demo",
    name: "NestJS/Next.js Demo",
    summary:
      "A full-stack app with its own NestJS API, a Next.js interface and a 3D lab.",
    intro:
      "A full-stack architecture demo: Next.js on the client and NestJS on the server. The project shows good practice for building modern web applications.",
    stack: {
      motion: ["Three.js"],
      ui: ["Next.js", "TypeScript", "Tailwind CSS"],
      api: ["NestJS", "JWT", "Swagger"],
      data: ["Prisma"],
    },
    cardTech: ["Next.js", "NestJS", "TypeScript", "Three.js"],
    cover: {
      src: "/projects/nestjs-demo.webp",
      alt: "The interactive 3D lab in the demo app",
    },
    highlights: [
      {
        title: "Frontend",
        text: "Next.js with the App Router for fast rendering and SEO, with dynamically loaded components and smooth transitions.",
      },
      {
        title: "Backend",
        text: "A scalable NestJS API: modular architecture, dependency injection and full TypeScript support.",
      },
    ],
    checklist: {
      title: "Standards and quality",
      items: [
        "End-to-end typing",
        "Database access through Prisma",
        "JWT authentication",
        "Data validation (Zod, class-validator)",
        "API documentation in Swagger",
      ],
    },
    note: {
      title: "Ready to grow",
      text: "The architecture makes it easy to add microservices and supports work in large teams.",
    },
    links: [
      {
        label: "Open the demo",
        href: "https://nestjs-nextjs-demo-frontend.vercel.app/pl/threejs",
      },
      {
        label: "Code on GitHub",
        href: "https://github.com/potnar/nestjs-nextjs-demo",
      },
    ],
  },
  {
    slug: "crowder",
    name: "Crowder.pro",
    summary:
      "A crowdfunding platform with Tpay and Stripe payments and campaign management.",
    intro:
      "A crowdfunding platform designed for scale and security. Creators raise funds on it, and backers support the projects they choose safely.",
    stack: {
      ui: ["React", "Next.js", "Material UI", "Tailwind CSS", "React Router"],
      api: ["Node.js", "JWT", "Tpay", "Stripe", "Docker"],
      data: ["PostgreSQL", "Redis"],
    },
    cardTech: ["React", "Next.js", "Node.js", "Tpay", "Stripe"],
    highlights: [],
    checklist: {
      title: "Key features",
      items: [
        "Payments through Tpay and Stripe",
        "Live campaign management",
        "Identity verification",
        "An analytics panel for creators",
        "Automatic reports and notifications",
      ],
    },
    note: {
      title: "Results and launch",
      text: "The project was tuned for loading speed and conversion. Next.js and Server Components gave very good Core Web Vitals, which helped the campaigns succeed.",
    },
    links: [{ label: "Visit Crowder.pro", href: "https://crowder.pro" }],
  },
  {
    slug: "pytajnikdb",
    name: "PytajnikDB",
    summary: "An interactive database with rich filtering and search.",
    intro:
      "An interactive database for searching and filtering large sets of information quickly. Instant search and rich filters set it apart.",
    stack: {
      ui: ["React", "Next.js", "TypeScript"],
      api: ["Firebase"],
      data: ["Prisma", "PostgreSQL", "Firestore"],
    },
    cardTech: ["Next.js", "Prisma", "PostgreSQL", "Firebase"],
    highlights: [
      {
        title: "Instant search",
        text: "Results appear in milliseconds thanks to indexing and optimised queries.",
      },
      {
        title: "Smart filters",
        text: "Context-aware filters lead straight to the records you are looking for.",
      },
      {
        title: "Frontend",
        text: "React with hooks throughout for a responsive interface.",
      },
      {
        title: "Backend",
        text: "Firebase Firestore syncs the data in real time.",
      },
      {
        title: "Security",
        text: "A system of roles and permissions for data access.",
      },
    ],
    note: {
      title: "Load testing",
      text: "The project went through rigorous load tests and stayed stable under thousands of concurrent queries.",
    },
    links: [],
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

/** The layers a project's stack covers, top to bottom. */
export function projectLayers(project: Project) {
  return layers.filter((layer) => project.stack[layer.id]?.length);
}
