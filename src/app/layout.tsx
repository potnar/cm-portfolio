import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SeasonFall } from "@/components/SeasonFall";
import { schemeScript } from "@/lib/color-scheme";
import { site } from "@/lib/site";
import { seasonScript } from "@/lib/season";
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
    "Lead frontend architect designing web architecture in React, Next.js and TypeScript that teams can grow for years and users get in a fraction of a second.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The season script sets data-season and data-effects on <html> before
    // React hydrates it.
    <html lang="en" className={schibsted.variable} suppressHydrationWarning>
      <head>
        {/* The inline script may change content to a stored choice before the
            first paint; React must not undo that. */}
        <meta
          name="color-scheme"
          content="light dark"
          suppressHydrationWarning
        />
        <script dangerouslySetInnerHTML={{ __html: schemeScript }} />
        <script dangerouslySetInnerHTML={{ __html: seasonScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <SiteHeader />
        <main className="flex-1 pt-header">{children}</main>
        <SiteFooter />
        <SeasonFall />
      </body>
    </html>
  );
}
