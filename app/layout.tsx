import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { LogoMonogram } from "@/components/brand/Logo";
import MobileNav from "@/components/MobileNav";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-display",
  display: "swap"
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap"
});

export const metadata: Metadata = {
  title: "STP Running Club",
  description: "Achieving Success Through Passion · Caracas · ESTD 2026"
};

export const viewport: Viewport = {
  themeColor: "#F0EBE1",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${archivo.variable} ${jetbrains.variable}`}>
      <body>
        <header className="sticky top-0 z-30 bg-bone/95 backdrop-blur-sm border-b border-ink/10">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 md:py-4 flex items-center justify-between gap-4">
            <Link href="/" aria-label="STP Running Club — home" className="flex items-center gap-3 shrink-0 overflow-visible">
              <span className="hidden sm:block w-12 md:w-14 text-ink shrink-0" aria-hidden>
                <LogoMonogram />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display font-black text-base md:text-lg tracking-tight uppercase">
                  STP <span className="font-light opacity-60">·</span> Running Club
                </span>
                <span className="font-mono text-[9px] md:text-[10px] tracking-[0.18em] uppercase text-stone mt-0.5">
                  CCS · ESTD 2026
                </span>
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 font-mono text-[11px] tracking-[0.12em] uppercase text-graphite">
              <Link href="/" className="opacity-70 hover:opacity-100 transition-opacity">
                Club
              </Link>
              <Link href="/#leaderboard" className="opacity-70 hover:opacity-100 transition-opacity">
                Runs
              </Link>
              <Link href="/#prs" className="opacity-70 hover:opacity-100 transition-opacity">
                Race
              </Link>
              <Link href="/connect" className="btn-club">
                JOIN
              </Link>
            </nav>
            <MobileNav />
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-12">{children}</main>
        <footer className="mt-16 border-t border-ink/10">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-mono text-[10px] tracking-[0.12em] uppercase text-stone">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-club shrink-0" />
              <span>10.4806° N · 66.9036° W · +900 M ASL</span>
            </div>
            <span>Success Through Passion</span>
            <a
              href="https://www.strava.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink transition-colors"
            >
              Powered by Strava
            </a>
            <span>STP · CCS · ESTD 2026</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
