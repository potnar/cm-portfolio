// Work history for the career timeline, newest first, as it stands on the
// owner's LinkedIn profile. Add a note only from what the owner stated.

export type Job = {
  years: string;
  role: string;
  company: string;
  note?: string;
};

export const career: Job[] = [
  {
    years: "2026 to now",
    role: "Frontend developer",
    company: "DOZ S.A.",
    note: "Migrating the DOZ online pharmacy from a legacy stack to Next.js with spec-driven development. Building components for the new design system, including carousels with IAB and MRC ad viewability tracking, and analytics through dataLayer events.",
  },
  {
    years: "2022 to now",
    role: "Programmer",
    company: "Merope",
    note: "Unreal Engine programming, with Niagara effects and multiplayer, alongside frontend work in React.",
  },
  {
    years: "2021 to now",
    role: "Owner",
    company: "MCH",
    note: "My own company for client projects.",
  },
  {
    years: "2021 to 2022",
    role: "Frontend developer",
    company: "GROW Poland",
  },
  {
    years: "2020 to 2021",
    role: "Junior frontend developer",
    company: "Open Mobi, BETFAN",
    note: "Landing pages and mailings connected to a CRM.",
  },
  {
    years: "2018 to 2020",
    role: "Web developer",
    company: "iPro",
    note: "Games in C# and Unity, websites in PHP and JavaScript, Moodle administration.",
  },
  {
    years: "2010 to 2018",
    role: "Before code",
    company: "LG Electronics, Inter Europol, Gazomontaż and others",
    note: "Mobile app testing, industrial automation and fibre network design.",
  },
];
