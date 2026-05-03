"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { subDays, startOfWeek, startOfMonth, parseISO } from "date-fns";
import type { Activity, Athlete } from "@/lib/metrics";
import { fmtDuration, computeStreak } from "@/lib/metrics";
import { GYM_TYPES, RUN_TYPES } from "@/lib/strava";

type MetricKey = "distance" | "time" | "hr" | "elevation" | "sessions" | "gym" | "streak";
type PeriodKey = "week" | "month" | "90d" | "all";

const METRICS: { key: MetricKey; label: string; unit: string; format: (v: number) => string }[] = [
  { key: "distance", label: "Distancia", unit: "km", format: v => `${v.toFixed(1)} km` },
  { key: "time", label: "Tiempo", unit: "h", format: v => fmtDuration(v) },
  { key: "hr", label: "FC promedio", unit: "bpm", format: v => `${Math.round(v)} bpm` },
  { key: "elevation", label: "Elevación", unit: "m", format: v => `${Math.round(v)} m` },
  { key: "sessions", label: "Sesiones", unit: "", format: v => `${v}` },
  { key: "gym", label: "Gym", unit: "", format: v => `${v}` },
  { key: "streak", label: "Racha", unit: "d", format: v => `${v}d` }
];

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: "week", label: "Semana" },
  { key: "month", label: "Mes" },
  { key: "90d", label: "90 días" },
  { key: "all", label: "All time" }
];

export default function CompareChart({
  athletes,
  activities
}: {
  athletes: Athlete[];
  activities: Activity[];
}) {
  const [metric, setMetric] = useState<MetricKey>("distance");
  const [period, setPeriod] = useState<PeriodKey>("week");

  const periodActs = useMemo(() => {
    const now = new Date();
    let cutoff: Date | null = null;
    if (period === "week") cutoff = startOfWeek(now, { weekStartsOn: 1 });
    else if (period === "month") cutoff = startOfMonth(now);
    else if (period === "90d") cutoff = subDays(now, 90);
    if (!cutoff) return activities;
    return activities.filter(a => parseISO(a.start_date) >= cutoff!);
  }, [activities, period]);

  const rows = useMemo(() => {
    const byAthlete = new Map<string, Activity[]>();
    for (const a of periodActs) {
      if (!byAthlete.has(a.athlete_id)) byAthlete.set(a.athlete_id, []);
      byAthlete.get(a.athlete_id)!.push(a);
    }
    const data = athletes.map(athlete => {
      const acts = byAthlete.get(athlete.id) ?? [];
      let value = 0;
      switch (metric) {
        case "distance":
          value = acts.reduce((s, a) => s + (a.distance ?? 0), 0) / 1000;
          break;
        case "time":
          value = acts.reduce((s, a) => s + a.moving_time, 0);
          break;
        case "hr": {
          const hrs = acts.map(a => a.average_heartrate).filter((x): x is number => !!x);
          value = hrs.length ? hrs.reduce((a, b) => a + b, 0) / hrs.length : 0;
          break;
        }
        case "elevation":
          value = acts.reduce((s, a) => s + (a.total_elevation_gain ?? 0), 0);
          break;
        case "sessions":
          value = acts.length;
          break;
        case "gym":
          value = acts.filter(a => GYM_TYPES.has(a.sport_type || a.type)).length;
          break;
        case "streak": {
          const allDates = new Set(activities.filter(a => a.athlete_id === athlete.id).map(a => a.start_date.slice(0, 10)));
          value = computeStreak(allDates);
          break;
        }
      }
      return { athlete, value };
    });
    return data.sort((a, b) => b.value - a.value);
  }, [athletes, activities, periodActs, metric]);

  const max = Math.max(...rows.map(r => r.value), 1);
  const meta = METRICS.find(m => m.key === metric)!;

  return (
    <div className="surface-paper">
      {/* metric tabs */}
      <div className="border-b border-ink/15 overflow-x-auto">
        <div className="flex gap-px min-w-max">
          {METRICS.map(m => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMetric(m.key)}
              className={`px-4 py-3 font-mono text-[11px] tracking-[0.12em] uppercase whitespace-nowrap transition ${
                metric === m.key ? "bg-ink text-bone" : "text-graphite hover:bg-bone-warm"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* period tabs */}
      <div className="flex flex-wrap gap-1 px-4 py-3 border-b border-ink/10">
        <span className="kicker-sm text-stone mr-2 self-center">Período</span>
        {PERIODS.map(p => (
          <button
            key={p.key}
            type="button"
            onClick={() => setPeriod(p.key)}
            className={`px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase border transition ${
              period === p.key
                ? "border-club text-club bg-club/5"
                : "border-ink/15 text-graphite hover:border-ink/40"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* bars */}
      <div className="p-5 md:p-6 space-y-3">
        {rows.length === 0 || rows.every(r => r.value === 0) ? (
          <div className="text-center py-6">
            <span className="kicker text-stone">Sin datos</span>
            <p className="mt-2 text-sm text-graphite">Sin actividades en este período.</p>
          </div>
        ) : (
          rows.map((r, i) => {
            const pct = max > 0 ? (r.value / max) * 100 : 0;
            const isLeader = i === 0 && r.value > 0;
            return (
              <Link
                key={r.athlete.id}
                href={`/athlete/${r.athlete.id}`}
                className="block group"
              >
                <div className="flex items-center gap-3 mb-1.5">
                  <span className={`font-mono text-xs w-6 ${isLeader ? "text-club font-bold" : "text-stone"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {r.athlete.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.athlete.avatar_url}
                      alt=""
                      className="w-6 h-6 grayscale border border-ink/20 shrink-0"
                    />
                  ) : (
                    <span className="w-6 h-6 bg-bone-warm border border-ink/20 inline-flex items-center justify-center font-display font-black text-[8px] shrink-0">
                      STP
                    </span>
                  )}
                  <span className="font-display font-semibold text-sm flex-1 truncate group-hover:text-club transition-colors">
                    {r.athlete.name}
                  </span>
                  <span className={`font-mono text-sm tabular-nums shrink-0 ${isLeader ? "text-club font-bold" : "text-ink"}`}>
                    {meta.format(r.value)}
                  </span>
                </div>
                <div className="ml-9 h-1.5 bg-bone-warm">
                  <div
                    className={`h-full transition-all duration-500 ${isLeader ? "bg-club" : "bg-ink"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
