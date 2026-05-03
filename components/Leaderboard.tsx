import Link from "next/link";
import { LeaderRow, fmtDuration } from "@/lib/metrics";
import { Flame, Trophy } from "lucide-react";

export default function Leaderboard({ rows, title }: { rows: LeaderRow[]; title: string }) {
  const medals = ["🥇", "🥈", "🥉"];
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Trophy size={16} className="text-stp-orange" /> {title}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-slate-400 text-xs uppercase">
            <tr>
              <th className="text-left py-2 w-8">#</th>
              <th className="text-left">Atleta</th>
              <th className="text-right">Tiempo</th>
              <th className="text-right">Km</th>
              <th className="text-right">Sesiones</th>
              <th className="text-right">Gym</th>
              <th className="text-right">HR</th>
              <th className="text-right">Racha</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.athlete.id} className="border-t border-stp-line">
                <td className="py-2 font-bold">
                  {medals[i] ?? i + 1}
                </td>
                <td>
                  <Link href={`/athlete/${r.athlete.id}`} className="flex items-center gap-2 hover:text-stp-orange">
                    {r.athlete.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.athlete.avatar_url} alt="" className="w-7 h-7 rounded-full" />
                    ) : (
                      <span className="w-7 h-7 rounded-full bg-stp-line" />
                    )}
                    <span className="font-medium">{r.athlete.name}</span>
                  </Link>
                </td>
                <td className="text-right tabular-nums">{fmtDuration(r.totalSeconds)}</td>
                <td className="text-right tabular-nums">{r.totalKm.toFixed(1)}</td>
                <td className="text-right tabular-nums">{r.sessions}</td>
                <td className="text-right tabular-nums">{r.gymSessions}</td>
                <td className="text-right tabular-nums">{r.avgHr ?? "—"}</td>
                <td className="text-right tabular-nums">
                  {r.currentStreak > 0 ? (
                    <span className="inline-flex items-center gap-1 text-stp-orange">
                      <Flame size={12} /> {r.currentStreak}d
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center text-slate-500 py-6">
                  Aún no hay atletas conectados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
