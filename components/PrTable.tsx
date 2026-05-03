import Link from "next/link";
import { Athlete, PR_DISTANCES, PrCell, PrKey, fmtTime } from "@/lib/metrics";

type Row = { athlete: Athlete; prs: Record<PrKey, PrCell> };

export default function PrTable({ rows }: { rows: Row[] }) {
  const bestPerKey: Record<PrKey, number | null> = {
    "1k": null,
    "5k": null,
    "10k": null,
    "21k": null,
    "42k": null
  };
  for (const r of rows) {
    for (const d of PR_DISTANCES) {
      const v = r.prs[d.key]?.sec;
      if (v && (bestPerKey[d.key] === null || v < (bestPerKey[d.key] as number))) {
        bestPerKey[d.key] = v;
      }
    }
  }

  if (rows.length === 0) {
    return (
      <div className="surface-paper p-8 text-center">
        <span className="kicker text-stone">Sin datos</span>
        <p className="mt-3 text-sm text-graphite">No hay actividades suficientes para calcular PRs.</p>
      </div>
    );
  }

  return (
    <div className="surface-paper">
      {/* desktop */}
      <div className="hidden md:block">
        <div className="grid grid-cols-[1.4fr_repeat(5,1fr)] gap-4 px-5 py-3 border-b border-ink/15 font-mono text-[10px] tracking-[0.12em] uppercase text-stone">
          <span>Atleta</span>
          {PR_DISTANCES.map(d => (
            <span key={d.key} className="text-right">
              {d.label}
            </span>
          ))}
        </div>
        {rows.map(r => (
          <Link
            key={r.athlete.id}
            href={`/athlete/${r.athlete.id}`}
            className="row-hover grid grid-cols-[1.4fr_repeat(5,1fr)] gap-4 px-5 py-4 items-center border-b border-ink/8 last:border-0 hover:bg-bone-warm/40"
          >
            <div className="flex items-center gap-3 min-w-0">
              {r.athlete.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={r.athlete.avatar_url}
                  alt=""
                  className="w-8 h-8 grayscale border border-ink/20"
                />
              ) : (
                <span className="w-8 h-8 bg-bone-warm border border-ink/20 inline-flex items-center justify-center font-display font-black text-[10px]">
                  STP
                </span>
              )}
              <span className="font-display font-semibold truncate">{r.athlete.name}</span>
            </div>
            {PR_DISTANCES.map(d => {
              const cell = r.prs[d.key];
              const isBest = cell && bestPerKey[d.key] === cell.sec;
              return (
                <span
                  key={d.key}
                  className={`font-mono text-sm text-right tabular-nums ${
                    isBest ? "text-club font-bold" : cell ? "text-ink" : "text-stone"
                  }`}
                >
                  {cell ? fmtTime(cell.sec) : "—"}
                </span>
              );
            })}
          </Link>
        ))}
      </div>

      {/* mobile cards */}
      <div className="md:hidden divide-y divide-ink/10">
        {rows.map(r => (
          <Link
            key={r.athlete.id}
            href={`/athlete/${r.athlete.id}`}
            className="block px-4 py-4"
          >
            <div className="flex items-center gap-3 mb-3">
              {r.athlete.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.athlete.avatar_url} alt="" className="w-9 h-9 grayscale border border-ink/20 shrink-0" />
              ) : (
                <span className="w-9 h-9 bg-bone-warm border border-ink/20 inline-flex items-center justify-center font-display font-black text-[10px] shrink-0">
                  STP
                </span>
              )}
              <span className="font-display font-semibold flex-1 truncate">{r.athlete.name}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {PR_DISTANCES.map(d => {
                const cell = r.prs[d.key];
                const isBest = cell && bestPerKey[d.key] === cell.sec;
                return (
                  <div key={d.key} className="text-center">
                    <div className="font-mono text-[9px] tracking-[0.1em] uppercase text-stone">{d.label}</div>
                    <div
                      className={`mt-1 font-mono text-xs tabular-nums ${
                        isBest ? "text-club font-bold" : cell ? "text-ink" : "text-stone"
                      }`}
                    >
                      {cell ? fmtTime(cell.sec) : "—"}
                    </div>
                  </div>
                );
              })}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
