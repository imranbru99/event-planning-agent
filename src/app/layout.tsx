import type { ReactNode } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import { THEME_COOKIE, APP_NAME, APP_TAGLINE } from "@/lib/constants";
import "./globals.css";

const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: { default: `${APP_NAME} — ${APP_TAGLINE}`, template: `%s · ${APP_NAME}` },
  description:
    "Hostwork is the planner desk for an event, its catering, venue, and music vendors, the task list, and a budget kept in cents. The coordinator warns when a quote no longer fits what is left.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const theme = jar.get(THEME_COOKIE)?.value === "cellar" ? "cellar" : "blush";
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${theme}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
