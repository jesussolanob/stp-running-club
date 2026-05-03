"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export default function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpen(!open)}
        className="p-2 -mr-2 text-ink"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && (
        <div className="fixed inset-x-0 top-[57px] bottom-0 bg-bone z-40 px-6 py-8 flex flex-col gap-2 border-t border-ink/10">
          <span className="kicker mb-4">Navegación</span>
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="font-display font-black text-3xl tracking-tight uppercase border-b border-ink/10 py-3"
          >
            Club
          </Link>
          <Link
            href="/#leaderboard"
            onClick={() => setOpen(false)}
            className="font-display font-black text-3xl tracking-tight uppercase border-b border-ink/10 py-3"
          >
            Runs
          </Link>
          <Link
            href="/#prs"
            onClick={() => setOpen(false)}
            className="font-display font-black text-3xl tracking-tight uppercase border-b border-ink/10 py-3"
          >
            Race
          </Link>
          <Link
            href="/connect"
            onClick={() => setOpen(false)}
            className="btn-club mt-6 w-full justify-center"
          >
            JOIN
          </Link>
          <div className="mt-auto pt-8 font-mono text-[10px] tracking-[0.12em] uppercase text-stone">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-club" />
              <span>10.4806° N · 66.9036° W</span>
            </div>
            <div className="mt-2">CCS · ESTD 2026</div>
          </div>
        </div>
      )}
    </div>
  );
}
