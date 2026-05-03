import Link from "next/link";
import { Athlete, PR_DISTANCES, PrCell, PrKey, fmtTime } from "@/lib/metrics";

type Row = { athlete: Athlete; prs: Record<PrKey, PrCell> };

export default function PrTable({ rows }: { rows: Row[] }) {
  const bestPerKey: Record<PrKey, number | null> = {
    "1k": null, "5k": null, "10k": null, "21k": null, "42k": null
  };
  for (const r of rows) {
    for (const d of PR_DISTANCES) {
      const v = r.prs[d.key]?.sec;
      if (v && (bestPerKey[d.key] === null || v < (bestPerKey[d.key] as number))) {
        bestPerKey[d.key] = v;
      }
    }
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Récords personales — comparativa</h3>
        <span className="text-xs text-slate-400">Mejor tiempo estimado por distancia</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-slate-400 text-xs uppercase">
            <tr>
              <th className="text-left py-2">Atleta</th>
              {PR_DISTANCES.map(d => (
                <th key={d.key} className="text-right">{d.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.athlete.id} className="border-t border-stp-line">
                <td className="py-2">
                  <Link href={`/athlete/${r.athlete.id}`} className="flex items-center gap-2 hover:text-stp-orange">
                    {r.athlete.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.athlete.avatar_url} alt="" className="w-7 h-7 rounded-full" />
                    ) : (
                      <span className="w-7 h-7 rounded-full bg-stp-line" />
                    )}
                    {r.athlete.name}
                  </Link>
                </td>
                {PR_DISTANCES.map(d => {
                  const cell = r.prs[d.key];
                  const isBest = cell && bestPerKey[d.key] === cell.sec;
                  return (
                    <td key={d.key} className={`text-right tabular-nums ${isBest ? "text-stp-orange font-bold" : ""}`}>
                      {cell ? fmtTime(cell.sec) : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-slate-500 py-6">
                  Sin actividades suficientes para calcular PRs
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
