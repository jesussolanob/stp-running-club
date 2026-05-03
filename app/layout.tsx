import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "STP Running Club",
  description: "Métricas y rachas de entrenamiento entre amigos — vía Strava"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="border-b border-stp-line bg-stp-dark/80 backdrop-blur sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight">
                STP<span className="text-stp-orange"> Running</span> Club
              </span>
            </Link>
            <nav className="flex items-center gap-6 text-sm text-slate-300">
              <Link href="/" className="hover:text-white">Dashboard</Link>
              <Link href="/connect" className="hover:text-white">Conectar Strava</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
        <footer className="max-w-6xl mx-auto px-6 py-8 text-xs text-slate-500">
          STP Running Club · Powered by Strava
        </footer>
      </body>
    </html>
  );
}
