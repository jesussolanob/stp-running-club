"use client";

import { useMemo } from "react";
import { format, parseISO, getDay } from "date-fns";
import { es } from "date-fns/locale";
import { labelForSport } from "@/lib/activity-icon";

type Day = { date: string; minutes: number; topSport?: string | null };

export default function StreakCalendar({ days, title }: { days: Day[]; title?: string }) {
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
    if (!min) return "bg-bone-warm";
    if (min < 20) return "bg-ink/15";
    if (min < 45) return "bg-ink/35";
    if (min < 75) return "bg-ink/65";
    return "bg-club";
  }

  const totalMinutes = days.reduce((s, d) => s + d.minutes, 0);
  const activeDays = days.filter(d => d.minutes > 0).length;

  return (
    <div className="surface-paper p-5 md:p-6">
      {(title || true) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          {title && <span className="kicker">{title}</span>}
          <div className="font-mono text-[10px] tracking-[0.1em] uppercase text-stone">
            {activeDays} días activos · {Math.round(totalMinutes / 60)}h totales
          </div>
        </div>
      )}
      <div className="overflow-x-auto pb-2 -mx-5 md:mx-0 px-5 md:px-0">
        <div className="flex gap-1 min-w-max">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((d, di) => (
                <div
                  key={di}
                  className={`w-3 h-3 ${d ? colorFor(d.minutes) : "bg-transparent"}`}
                  title={
                    d
                      ? `${format(parseISO(d.date), "d MMM", { locale: es })} · ${d.minutes} min${
                          d.topSport ? " · " + labelForSport(d.topSport) : ""
                        }`
                      : ""
                  }
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4 font-mono text-[10px] tracking-[0.1em] uppercase text-stone">
        <span>menos</span>
        <span className="w-3 h-3 bg-bone-warm border border-ink/10" />
        <span className="w-3 h-3 bg-ink/15" />
        <span className="w-3 h-3 bg-ink/35" />
        <span className="w-3 h-3 bg-ink/65" />
        <span className="w-3 h-3 bg-club" />
        <span>más</span>
      </div>
    </div>
  );
}
