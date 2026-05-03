"use client";

import { useMemo } from "react";
import { format, parseISO, getDay } from "date-fns";
import { es } from "date-fns/locale";

type Day = { date: string; minutes: number };

export default function StreakCalendar({
  days,
  title
}: {
  days: Day[];
  title?: string;
}) {
  const weeks = useMemo(() => {
    if (!days.length) return [];
    const padded: (Day | null)[] = [];
    const first = parseISO(days[0].date);
    const firstDow = (getDay(first) + 6) % 7;
    for (let i = 0; i < firstDow; i++) padded.push(null);
    padded.push(...days);
    while (padded.length % 7 !== 0) padded.push(null);
    const w: (Day | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) w.push(padded.slice(i, i + 7));
    return w;
  }, [days]);

  function colorFor(min: number) {
    if (!min) return "bg-stp-line";
    if (min < 20) return "bg-orange-900/60";
    if (min < 45) return "bg-orange-700";
    if (min < 75) return "bg-orange-500";
    return "bg-orange-400";
  }

  const totalMinutes = days.reduce((s, d) => s + d.minutes, 0);
  const activeDays = days.filter(d => d.minutes > 0).length;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">{title ?? "Actividad — últimos 90 días"}</h3>
        <div className="text-xs text-slate-400">
          {activeDays} días activos · {Math.round(totalMinutes / 60)}h totales
        </div>
      </div>
      <div className="flex gap-1 overflow-x-auto pb-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((d, di) => (
              <div
                key={di}
                className={`w-3 h-3 rounded-sm ${d ? colorFor(d.minutes) : "bg-transparent"}`}
                title={d ? `${format(parseISO(d.date), "d MMM", { locale: es })} · ${d.minutes} min` : ""}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-3 text-[10px] text-slate-500">
        <span>menos</span>
        <span className="w-3 h-3 rounded-sm bg-stp-line" />
        <span className="w-3 h-3 rounded-sm bg-orange-900/60" />
        <span className="w-3 h-3 rounded-sm bg-orange-700" />
        <span className="w-3 h-3 rounded-sm bg-orange-500" />
        <span className="w-3 h-3 rounded-sm bg-orange-400" />
        <span>más</span>
      </div>
    </div>
  );
}
