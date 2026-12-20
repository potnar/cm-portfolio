import { layers, type LayerId } from "./layers";

export type Project = {
  slug: string;
  name: string;
  /** One sentence for the home page card and the meta description. */
  summary: string;
  /** Opening paragraph of the project page. */
  intro: string;
  /** Technologies grouped by the layer of the app they belong to. */
  stack: Partial<Record<LayerId, string[]>>;
  /** The short list shown on the home page card. */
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
      "Platforma fitness, która czyta pliki .FIT z zegarków Suunto i ze Stravy oraz śledzi parametry zdrowia.",
    intro:
      "Platforma do monitorowania postępów sportowych i zdrowotnych. StrideStack łączy dane z wielu źródeł i pozwala analizować treningi oraz parametry organizmu w jednym, przejrzystym miejscu.",
    stack: {
      ui: ["Next.js", "PWA", "Mapbox"],
      data: ["Prisma", "PostgreSQL"],
    },
    cardTech: ["Next.js", "Prisma", "PostgreSQL", "PWA"],
    cover: {
      src: "/projects/stridestack.webp",
      alt: "Ekran postępów w aplikacji StrideStack",
    },
    highlights: [
      {
        title: "Parsing plików .FIT",
        text: "Własny parser plików .FIT importuje dane prosto z urządzeń Suunto i Garmin oraz ze Stravy.",
      },
      {
        title: "Parametry zdrowia",
        text: "Masa ciała, BMI i inne wskaźniki zdrowia z wykresami trendów.",
      },
      {
        title: "Analiza trasy",
        text: "Wizualizacja GPS i analiza tempa na mapach Mapbox.",
      },
      {
        title: "Dashboard",
        text: "Personalizowany widok z najnowszymi statystykami i osiągnięciami.",
      },
      {
        title: "PWA",
        text: "Aplikację można zainstalować na telefonie i używać offline.",
      },
    ],
    note: {
      title: "Technologia i wydajność",
      text: "System działa na Next.js 15, Prisma ORM i PostgreSQL. Binarne pliki .FIT przetwarzają zoptymalizowane algorytmy, które szybko obrabiają dane po stronie klienta i serwera.",
    },
    links: [
      { label: "Otwórz demo", href: "https://stridestack.vercel.app" },
      {
        label: "Kod na GitHubie",
        href: "https://github.com/potnar/stridestack",
      },
    ],
  },
  {
    slug: "data-janitor",
    name: "Data Janitor",
    summary:
      "Czyści i przekształca dane z plików CSV i Excel według automatycznych reguł.",
    intro:
      "Narzędzie, które automatyzuje czyszczenie i transformację danych. Data Janitor zamienia chaos w uporządkowane informacje i oszczędza godziny żmudnej pracy ręcznej.",
    stack: {
      ui: ["React", "TypeScript"],
      data: ["Parsowanie CSV i Excel w przeglądarce"],
    },
    cardTech: ["React", "TypeScript"],
    cover: {
      src: "/projects/data-janitor.webp",
      alt: "Ekran importu plików w aplikacji Data Janitor",
    },
    highlights: [
      {
        title: "Import CSV i Excel",
        text: "Szybki import i podgląd dużych zbiorów danych z arkuszy kalkulacyjnych.",
      },
      {
        title: "Automatyczne reguły",
        text: "Reguły naprawcze stosowane jednym kliknięciem do tysięcy rekordów naraz.",
      },
      {
        title: "Standaryzacja",
        text: "Ujednolica formaty dat, numerów telefonów i adresów e-mail.",
      },
      {
        title: "Deduplikacja",
        text: "Wykrywa i scala zduplikowane wpisy.",
      },
      {
        title: "Eksport",
        text: "Oczyszczone dane do pobrania w formacie gotowym do użycia.",
      },
    ],
    note: {
      title: "Dane zostają w przeglądarce",
      text: "Aplikacja przetwarza pliki lokalnie, w przeglądarce, więc działa szybko, a dane nie trafiają na żaden serwer.",
    },
    links: [
      { label: "Otwórz demo", href: "https://data-janitor-pl.vercel.app" },
      {
        label: "Kod na GitHubie",
        href: "https://github.com/potnar/data-janitor",
      },
    ],
  },
  {
    slug: "utm-architect",
    name: "UTM Architect",
    summary: "Kreator i walidator linków śledzących kampanie marketingowe.",
    intro:
      "Narzędzie do zarządzania linkami kampanii marketingowych. UTM Architect pozwala szybko generować, katalogować i walidować parametry śledzenia, dzięki czemu dane analityczne pozostają spójne.",
    stack: {
      ui: ["React", "Vite"],
      data: ["Local Storage"],
    },
    cardTech: ["React", "Vite"],
    cover: {
      src: "/projects/utm-architect.webp",
      alt: "Formularz parametrów kampanii w aplikacji UTM Architect",
    },
    highlights: [
      {
        title: "Precyzyjne śledzenie",
        text: "Szablony i walidacja w czasie rzeczywistym eliminują błędy w nazwach kampanii.",
      },
      {
        title: "Łatwe udostępnianie",
        text: "Gotowy link można od razu skopiować albo zamienić w kod QR do materiałów offline.",
      },
      {
        title: "Generator",
        text: "Prosty interfejs do budowania linków z parametrami UTM.",
      },
      {
        title: "Historia",
        text: "Wygenerowane linki zapisują się w lokalnej historii przeglądarki.",
      },
      {
        title: "Szablony",
        text: "Zestawy parametrów dla powtarzalnych kampanii.",
      },
    ],
    note: {
      title: "Marketing i technologia",
      text: "Narzędzie dla marketerów, którzy potrzebują niezawodnego i szybkiego sposobu na porządek w linkach reklamowych.",
    },
    links: [
      { label: "Otwórz demo", href: "https://utm-architect-app.vercel.app" },
      {
        label: "Kod na GitHubie",
        href: "https://github.com/potnar/utm-architect",
      },
    ],
  },
  {
    slug: "nestjs-demo",
    name: "NestJS/Next.js Demo",
    summary:
      "Aplikacja fullstack z własnym API w NestJS, interfejsem w Next.js i laboratorium 3D.",
    intro:
      "Demonstracja architektury fullstack: Next.js po stronie klienta i NestJS po stronie serwera. Projekt pokazuje dobre praktyki budowania nowoczesnych aplikacji webowych.",
    stack: {
      motion: ["Three.js"],
      ui: ["Next.js", "TypeScript", "Tailwind CSS"],
      api: ["NestJS", "JWT", "Swagger"],
      data: ["Prisma"],
    },
    cardTech: ["Next.js", "NestJS", "TypeScript", "Three.js"],
    cover: {
      src: "/projects/nestjs-demo.webp",
      alt: "Interaktywne laboratorium 3D w aplikacji demo",
    },
    highlights: [
      {
        title: "Frontend",
        text: "Next.js z App Routerem dla szybkiego renderowania i SEO, z dynamicznym ładowaniem komponentów i płynnymi przejściami.",
      },
      {
        title: "Backend",
        text: "Skalowalne API w NestJS: architektura modułowa, wstrzykiwanie zależności i pełne wsparcie TypeScriptu.",
      },
    ],
    checklist: {
      title: "Standardy i jakość",
      items: [
        "Pełna typizacja end-to-end",
        "Integracja z bazą danych przez Prisma",
        "Uwierzytelnianie JWT",
        "Walidacja danych (Zod, class-validator)",
        "Dokumentacja API w Swaggerze",
      ],
    },
    note: {
      title: "Gotowe na rozbudowę",
      text: "Architektura pozwala łatwo dodawać mikrousługi i wspiera pracę w dużych zespołach.",
    },
    links: [
      {
        label: "Otwórz demo",
        href: "https://nestjs-nextjs-demo-frontend.vercel.app/pl/threejs",
      },
      {
        label: "Kod na GitHubie",
        href: "https://github.com/potnar/nestjs-nextjs-demo",
      },
    ],
  },
  {
    slug: "crowder",
    name: "Crowder.pro",
    summary:
      "Platforma crowdfundingowa z płatnościami Tpay i Stripe oraz obsługą kampanii.",
    intro:
      "Platforma crowdfundingowa zaprojektowana z myślą o skalowalności i bezpieczeństwie. Twórcy zbierają na niej fundusze, a inwestorzy bezpiecznie wspierają wybrane projekty.",
    stack: {
      ui: ["React", "Next.js", "Material UI", "Tailwind CSS", "React Router"],
      api: ["Node.js", "JWT", "Tpay", "Stripe", "Docker"],
      data: ["PostgreSQL", "Redis"],
    },
    cardTech: ["React", "Next.js", "Node.js", "Tpay", "Stripe"],
    highlights: [],
    checklist: {
      title: "Kluczowe funkcje",
      items: [
        "Płatności przez Tpay i Stripe",
        "Zarządzanie kampaniami w czasie rzeczywistym",
        "Weryfikacja tożsamości",
        "Panel analityczny dla twórców",
        "Automatyczne raporty i powiadomienia",
      ],
    },
    note: {
      title: "Wyniki i wdrożenie",
      text: "Projekt zoptymalizowano pod kątem szybkości ładowania i konwersji. Next.js i Server Components dały bardzo dobre wyniki Core Web Vitals, co przełożyło się na sukces kampanii.",
    },
    links: [{ label: "Odwiedź Crowder.pro", href: "https://crowder.pro" }],
  },
  {
    slug: "pytajnikdb",
    name: "PytajnikDB",
    summary:
      "Interaktywna baza danych z rozbudowanym filtrowaniem i wyszukiwaniem.",
    intro:
      "Interaktywna baza danych do szybkiego wyszukiwania i filtrowania dużych zbiorów informacji. Wyróżnia ją wyszukiwanie natychmiastowe i rozbudowane filtry.",
    stack: {
      ui: ["React", "Next.js", "TypeScript"],
      api: ["Firebase"],
      data: ["Prisma", "PostgreSQL", "Firestore"],
    },
    cardTech: ["Next.js", "Prisma", "PostgreSQL", "Firebase"],
    highlights: [
      {
        title: "Wyszukiwanie natychmiastowe",
        text: "Wyniki pojawiają się w milisekundach dzięki indeksowaniu i optymalizacji zapytań.",
      },
      {
        title: "Inteligentne filtry",
        text: "Filtry zależne od kontekstu prowadzą prosto do szukanych rekordów.",
      },
      {
        title: "Frontend",
        text: "React z pełnym wykorzystaniem hooków dla responsywnego interfejsu.",
      },
      {
        title: "Backend",
        text: "Firebase Firestore synchronizuje dane w czasie rzeczywistym.",
      },
      {
        title: "Bezpieczeństwo",
        text: "System ról i uprawnień dostępu do danych.",
      },
    ],
    note: {
      title: "Testy obciążeniowe",
      text: "Projekt przeszedł rygorystyczne testy obciążeniowe i działał stabilnie przy tysiącach jednoczesnych zapytań.",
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

/** The projects that use each layer, in the order of the project list. */
export const projectsByLayer = Object.fromEntries(
  layers.map((layer) => [
    layer.id,
    projects.filter((project) => project.stack[layer.id]?.length),
  ]),
) as Record<LayerId, Project[]>;
