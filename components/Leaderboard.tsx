import Link from "next/link";
import { LeaderRow, fmtDuration } from "@/lib/metrics";
import { Flame } from "lucide-react";

export default function Leaderboard({ rows }: { rows: LeaderRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="surface-paper p-8 text-center">
        <span className="kicker text-stone">Sin datos</span>
        <p className="mt-3 text-sm text-graphite">Aún no hay atletas conectados al club.</p>
      </div>
    );
  }

  return (
    <div className="surface-paper">
      {/* desktop: tabla — mobile: cards */}
      <div className="hidden md:block">
        <div className="grid grid-cols-[40px_1fr_100px_70px_70px_70px_70px] gap-4 px-5 py-3 border-b border-ink/15 font-mono text-[10px] tracking-[0.12em] uppercase text-stone">
          <span>#</span>
          <span>Atleta</span>
          <span className="text-right">Tiempo</span>
          <span className="text-right">KM</span>
          <span className="text-right">Ses.</span>
          <span className="text-right">Gym</span>
          <span className="text-right">Racha</span>
        </div>
        {rows.map((r, i) => {
          const isLeader = i === 0;
          return (
            <Link
              key={r.athlete.id}
              href={`/athlete/${r.athlete.id}`}
              className="row-hover grid grid-cols-[40px_1fr_100px_70px_70px_70px_70px] gap-4 px-5 py-4 items-center border-b border-ink/8 last:border-0 hover:bg-bone-warm/40 transition-colors"
            >
              <span
                className={`font-mono text-sm font-bold ${isLeader ? "text-club" : "text-graphite"}`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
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
              <span className={`font-mono text-sm text-right tabular-nums ${isLeader ? "text-club font-bold" : ""}`}>
                {fmtDuration(r.totalSeconds)}
              </span>
              <span className="font-mono text-sm text-right tabular-nums">{r.totalKm.toFixed(1)}</span>
              <span className="font-mono text-sm text-right tabular-nums">{r.sessions}</span>
              <span className="font-mono text-sm text-right tabular-nums">{r.gymSessions}</span>
              <span className="font-mono text-sm text-right tabular-nums">
                {r.currentStreak > 0 ? (
                  <span className="inline-flex items-center justify-end gap-1 text-club">
                    <Flame size={11} />
                    {r.currentStreak}d
                  </span>
                ) : (
                  <span className="text-stone">—</span>
                )}
              </span>
            </Link>
          );
        })}
      </div>

      {/* mobile cards */}
      <div className="md:hidden divide-y divide-ink/10">
        {rows.map((r, i) => {
          const isLeader = i === 0;
          return (
            <Link
              key={r.athlete.id}
              href={`/athlete/${r.athlete.id}`}
              className="block px-4 py-4 row-hover"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`font-mono text-sm font-bold w-7 ${isLeader ? "text-club" : "text-graphite"}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                {r.athlete.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.athlete.avatar_url}
                    alt=""
                    className="w-9 h-9 grayscale border border-ink/20 shrink-0"
                  />
                ) : (
                  <span className="w-9 h-9 bg-bone-warm border border-ink/20 inline-flex items-center justify-center font-display font-black text-[10px] shrink-0">
                    STP
                  </span>
                )}
                <span className="font-display font-semibold flex-1 truncate">{r.athlete.name}</span>
                {r.currentStreak > 0 && (
                  <span className="inline-flex items-center gap-1 text-club font-mono text-xs shrink-0">
                    <Flame size={11} />
                    {r.currentStreak}d
                  </span>
                )}
              </div>
              <div className="ml-10 mt-3 grid grid-cols-4 gap-3 font-mono text-[10px] uppercase tracking-[0.08em] text-stone">
                <Stat label="Tiempo" value={fmtDuration(r.totalSeconds)} highlight={isLeader} />
                <Stat label="KM" value={r.totalKm.toFixed(1)} />
                <Stat label="Ses." value={r.sessions} />
                <Stat label="Gym" value={r.gymSessions} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* CTA strip */}
      <div className="surface-ink py-3 px-4 text-center font-mono text-[10px] tracking-[0.18em] uppercase">
        Upcoming · Long Run Sat 5:30
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div>
      <div className="text-[9px] tracking-[0.1em]">{label}</div>
      <div className={`mt-1 text-sm tabular-nums ${highlight ? "text-club font-bold" : "text-ink"}`}>
        {value}
      </div>
    </div>
  );
}
