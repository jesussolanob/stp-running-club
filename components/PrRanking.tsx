"use client";

import { useState } from "react";
import { Athlete, PR_DISTANCES, PrCell, PrKey, fmtTime, rankByDistance } from "@/lib/metrics";

type Row = { athlete: Athlete; prs: Record<PrKey, PrCell> };

export default function PrRanking({ rows }: { rows: Row[] }) {
  const [active, setActive] = useState<PrKey>("5k");
  const ranked = rankByDistance(rows, active);

  return (
    <div className="surface-paper">
      <div className="flex flex-wrap gap-1 p-3 border-b border-ink/15">
        {PR_DISTANCES.map(d => (
          <button
            key={d.key}
            type="button"
            onClick={() => setActive(d.key)}
            className={`flex-1 min-w-[60px] py-2 px-3 font-mono text-[11px] tracking-[0.12em] uppercase transition ${
              active === d.key
                ? "bg-ink text-bone"
                : "bg-transparent text-graphite hover:bg-bone-warm"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      {ranked.length === 0 ? (
        <div className="p-8 text-center">
          <span className="kicker text-stone">Sin registros</span>
          <p className="mt-3 text-sm text-graphite">Nadie ha completado esta distancia aún.</p>
        </div>
      ) : (
        <ol>
          {ranked.map((r, i) => {
            const isLeader = i === 0;
            return (
              <li
                key={r.athlete.id}
                className={`flex items-center gap-3 px-5 py-4 border-b border-ink/8 last:border-0 ${
                  isLeader ? "bg-bone-warm/40" : ""
                }`}
              >
                <span className={`font-mono text-sm font-bold w-8 ${isLeader ? "text-club" : "text-graphite"}`}>
                  {String(r.pos).padStart(2, "0")}
                </span>
                {r.athlete.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.athlete.avatar_url} alt="" className="w-9 h-9 grayscale border border-ink/20 shrink-0" />
                ) : (
                  <span className="w-9 h-9 bg-bone-warm border border-ink/20 inline-flex items-center justify-center font-display font-black text-[10px] shrink-0">
                    STP
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-display font-semibold truncate">{r.athlete.name}</div>
                  <div className="font-mono text-[10px] tracking-[0.1em] uppercase text-stone">
                    {new Date(r.pr.date).toLocaleDateString("es-VE", { day: "2-digit", month: "short" }).toUpperCase()}
                  </div>
                </div>
                <span
                  className={`font-mono text-base tabular-nums shrink-0 ${
                    isLeader ? "text-club font-bold" : "text-ink"
                  }`}
                >
                  {fmtTime(r.pr.sec)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
