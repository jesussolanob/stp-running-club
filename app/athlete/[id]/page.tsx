import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import {
  Activity,
  Athlete,
  PR_DISTANCES,
  activitiesByWeek,
  buildHeatmap,
  bestTimeForDistance,
  computeStreak,
  fmtDuration,
  fmtTime
} from "@/lib/metrics";
import { GYM_TYPES, RUN_TYPES } from "@/lib/strava";
import StreakCalendar from "@/components/StreakCalendar";
import HrChart from "@/components/HrChart";
import WeeklyVolume from "@/components/WeeklyVolume";
import { format, parseISO, subDays } from "date-fns";
import { es } from "date-fns/locale";

export const dynamic = "force-dynamic";

export default async function AthletePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = supabaseAdmin();

  const { data: athlete } = await sb
    .from("athletes")
    .select("id, strava_id, name, avatar_url, city, last_sync_at")
    .eq("id", id)
    .single();
  if (!athlete) notFound();

  const { data: activities } = await sb
    .from("activities")
    .select("id, athlete_id, type, sport_type, name, start_date, moving_time, distance, total_elevation_gain, average_heartrate, max_heartrate, average_speed, kilojoules")
    .eq("athlete_id", id)
    .order("start_date", { ascending: false });

  const acts = (activities ?? []) as Activity[];
  const totalSec = acts.reduce((s, a) => s + a.moving_time, 0);
  const totalKm = acts.reduce((s, a) => s + (a.distance ?? 0), 0) / 1000;
  const totalElev = Math.round(acts.reduce((s, a) => s + (a.total_elevation_gain ?? 0), 0));
  const runs = acts.filter(a => RUN_TYPES.has(a.sport_type || a.type));
  const gym = acts.filter(a => GYM_TYPES.has(a.sport_type || a.type));

  const dates = new Set(acts.map(a => a.start_date.slice(0, 10)));
  const streak = computeStreak(dates);

  const heatmap = buildHeatmap(acts, 91);
  const weekly = activitiesByWeek(acts, 8);

  const last30 = acts.filter(a => parseISO(a.start_date) >= subDays(new Date(), 30));
  const hrSeries: { name: string; hr: number }[] = [];
  for (const a of last30) {
    if (a.average_heartrate) {
      hrSeries.push({
        name: format(parseISO(a.start_date), "d MMM", { locale: es }),
        hr: Math.round(a.average_heartrate)
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {athlete.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={athlete.avatar_url as string} alt="" className="w-16 h-16 rounded-full" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-stp-line" />
          )}
          <div>
            <h1 className="text-3xl font-black">{athlete.name}</h1>
            <p className="text-slate-400 text-sm">
              {athlete.city ?? "—"} · racha {streak} días
              {athlete.last_sync_at ? ` · sync ${format(parseISO(athlete.last_sync_at as string), "d MMM HH:mm", { locale: es })}` : ""}
            </p>
          </div>
        </div>
        <Link href="/" className="text-sm text-slate-400 hover:text-white">← Dashboard</Link>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Stat label="Tiempo total" value={fmtDuration(totalSec)} />
        <Stat label="Distancia" value={`${totalKm.toFixed(1)} km`} />
        <Stat label="Elevación" value={`${totalElev} m`} />
        <Stat label="Sesiones run" value={runs.length} />
        <Stat label="Sesiones gym" value={gym.length} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WeeklyVolume data={weekly} />
        <HrChart data={hrSeries.slice(-15).reverse()} />
      </section>

      <section>
        <StreakCalendar days={heatmap} title="Calendario de actividad — últimos 90 días" />
      </section>

      <section className="card p-5">
        <h3 className="font-semibold mb-4">Récords personales</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {PR_DISTANCES.map(d => {
            const pr = bestTimeForDistance(acts, d.meters);
            return (
              <div key={d.key} className="bg-stp-dark border border-stp-line rounded-xl p-4">
                <div className="text-xs text-slate-400">{d.label}</div>
                <div className="text-2xl font-bold tabular-nums mt-1">
                  {pr ? fmtTime(pr.sec) : "—"}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  {pr ? format(parseISO(pr.date), "d MMM yyyy", { locale: es }) : "Sin registro"}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card p-5">
        <h3 className="font-semibold mb-3">Últimas actividades</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-slate-400 text-xs uppercase">
              <tr>
                <th className="text-left py-2">Fecha</th>
                <th className="text-left">Tipo</th>
                <th className="text-left">Nombre</th>
                <th className="text-right">Distancia</th>
                <th className="text-right">Tiempo</th>
                <th className="text-right">HR</th>
              </tr>
            </thead>
            <tbody>
              {acts.slice(0, 20).map(a => (
                <tr key={a.id} className="border-t border-stp-line">
                  <td className="py-2 text-slate-400">
                    {format(parseISO(a.start_date), "d MMM", { locale: es })}
                  </td>
                  <td>{a.sport_type || a.type}</td>
                  <td className="truncate max-w-xs">{a.name}</td>
                  <td className="text-right tabular-nums">{((a.distance ?? 0) / 1000).toFixed(2)} km</td>
                  <td className="text-right tabular-nums">{fmtDuration(a.moving_time)}</td>
                  <td className="text-right tabular-nums">{a.average_heartrate ? Math.round(a.average_heartrate) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="text-xl font-bold mt-1">{value}</div>
    </div>
  );
}
