"use client";

import { useMemo, useState } from "react";
import { addMonths, eachDayOfInterval, endOfMonth, format, isSameMonth, parseISO, startOfMonth, startOfWeek, subMonths } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { emojiForSport, labelForSport } from "@/lib/activity-icon";
import type { HeatmapDay } from "@/lib/metrics";

export default function ActivityCalendar({ days }: { days: HeatmapDay[] }) {
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));

  const byDate = useMemo(() => {
    const m = new Map<string, HeatmapDay>();
    for (const d of days) m.set(d.date, d);
    return m;
  }, [days]);

  const grid = useMemo(() => {
    const monthStart = startOfMonth(cursor);
    const monthEnd = endOfMonth(cursor);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const gridEnd = startOfWeek(addMonths(monthStart, 1), { weekStartsOn: 1 });
    const all = eachDayOfInterval({ start: gridStart, end: gridEnd });
    return all.slice(0, 42);
  }, [cursor]);

  const monthLabel = format(cursor, "MMMM yyyy", { locale: es }).toUpperCase();
  const weekdays = ["L", "M", "X", "J", "V", "S", "D"];

  const monthActiveDays = grid.filter(d => isSameMonth(d, cursor) && (byDate.get(format(d, "yyyy-MM-dd"))?.minutes ?? 0) > 0).length;

  return (
    <div className="surface-paper p-5 md:p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <span className="kicker">Actividad mensual</span>
          <h3 className="display-h3 mt-2">{monthLabel}</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCursor(subMonths(cursor, 1))}
            className="w-9 h-9 flex items-center justify-center border border-ink/20 hover:bg-bone-warm"
            aria-label="Mes anterior"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => setCursor(startOfMonth(new Date()))}
            className="px-3 h-9 font-mono text-[10px] tracking-[0.12em] uppercase border border-ink/20 hover:bg-bone-warm"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => setCursor(addMonths(cursor, 1))}
            className="w-9 h-9 flex items-center justify-center border border-ink/20 hover:bg-bone-warm"
            aria-label="Mes siguiente"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 font-mono text-[10px] tracking-[0.12em] uppercase text-stone mb-2">
        {weekdays.map(w => (
          <div key={w} className="text-center py-1">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {grid.map(d => {
          const k = format(d, "yyyy-MM-dd");
          const day = byDate.get(k);
          const inMonth = isSameMonth(d, cursor);
          const hasActivity = (day?.minutes ?? 0) > 0;
          const emoji = day && day.topSport ? emojiForSport(day.topSport) : "";
          const label = day && day.topSport ? labelForSport(day.topSport) : "";
          return (
            <div
              key={k}
              className={`relative aspect-square flex flex-col items-center justify-center border ${
                hasActivity ? "border-ink/20 bg-bone-warm/60" : "border-ink/8 bg-bone"
              } ${!inMonth ? "opacity-30" : ""}`}
              title={day ? `${format(d, "d MMM", { locale: es })} · ${day.minutes} min · ${label}` : ""}
            >
              <span className="absolute top-1 left-1.5 font-mono text-[9px] text-stone">{format(d, "d")}</span>
              {hasActivity && (
                <span className="text-base md:text-xl leading-none mt-2" aria-label={label}>
                  {emoji}
                </span>
              )}
              {hasActivity && (
                <span className="absolute bottom-0.5 right-1 font-mono text-[8px] text-stone tabular-nums">
                  {day!.minutes}m
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="hairline my-5" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] tracking-[0.1em] uppercase text-stone">
        <span>{monthActiveDays} días activos</span>
        <span className="opacity-50">·</span>
        <span>🏃 Run</span>
        <span>🚴 Ride</span>
        <span>🏋️ Pesas</span>
        <span>⛰️ Trail</span>
        <span>🧘 Yoga</span>
        <span>🏊 Swim</span>
      </div>
    </div>
  );
}
