"use client";

import { useState } from "react";
import { Athlete, PR_DISTANCES, PrCell, PrKey, fmtTime, rankByDistance } from "@/lib/metrics";

type Row = { athlete: Athlete; prs: Record<PrKey, PrCell> };

export default function PrRanking({ rows }: { rows: Row[] }) {
  const [active, setActive] = useState<PrKey>("5k");
  const ranked = rankByDistance(rows, active);
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Ranking por distancia</h3>
        <div className="flex bg-stp-line rounded-lg p-1 text-xs">
          {PR_DISTANCES.map(d => (
            <button
              key={d.key}
              onClick={() => setActive(d.key)}
              className={`px-3 py-1 rounded-md transition ${
                active === d.key ? "bg-stp-orange text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {ranked.length === 0 ? (
        <div className="text-center text-slate-500 py-6 text-sm">
          Nadie ha completado esta distancia aún
        </div>
      ) : (
        <ol className="space-y-2">
          {ranked.map((r, i) => (
            <li key={r.athlete.id} className="flex items-center justify-between border-t border-stp-line pt-2">
              <div className="flex items-center gap-3">
                <span className="w-6 text-center font-bold">{medals[i] ?? r.pos}</span>
                {r.athlete.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.athlete.avatar_url} alt="" className="w-8 h-8 rounded-full" />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-stp-line" />
                )}
                <span className="font-medium">{r.athlete.name}</span>
              </div>
              <div className="text-right">
                <div className="font-bold tabular-nums">{fmtTime(r.pr.sec)}</div>
                <div className="text-[10px] text-slate-500">
                  {new Date(r.pr.date).toLocaleDateString("es-VE")}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
