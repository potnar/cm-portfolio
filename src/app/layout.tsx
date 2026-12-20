import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { schemeScript } from "@/lib/color-scheme";
import { site } from "@/lib/site";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: ${site.role}`,
    template: `%s | ${site.name}`,
  },
  description:
    "Projektuję i buduję aplikacje webowe w React, Next.js i TypeScript, od interfejsu i animacji 3D po API i bazę danych.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className={schibsted.variable}>
      <head>
        {/* The inline script may change content to a stored choice before the
            first paint; React must not undo that. */}
        <meta
          name="color-scheme"
          content="light dark"
          suppressHydrationWarning
        />
        <script dangerouslySetInnerHTML={{ __html: schemeScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <SiteHeader />
        <main className="flex-1 pt-header">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
