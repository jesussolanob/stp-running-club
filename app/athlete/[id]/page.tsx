import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import {
  Activity,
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
import ActivityCalendar from "@/components/ActivityCalendar";
import HrChart from "@/components/HrChart";
import WeeklyVolume from "@/components/WeeklyVolume";
import RouteTrace from "@/components/RouteTrace";
import { emojiForSport, labelForSport } from "@/lib/activity-icon";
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
    .select(
      "id, athlete_id, type, sport_type, name, start_date, moving_time, distance, total_elevation_gain, average_heartrate, max_heartrate, average_speed, kilojoules, summary_polyline"
    )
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
    <div className="space-y-10 md:space-y-16">
      {/* HERO */}
      <section className="border-b border-ink/15 pb-8 md:pb-12">
        <Link
          href="/"
          className="inline-block font-mono text-[10px] tracking-[0.12em] uppercase text-stone hover:text-ink mb-6"
        >
          ← Club
        </Link>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="flex items-center gap-4 md:gap-6">
            {athlete.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={athlete.avatar_url as string}
                alt=""
                className="w-20 h-20 md:w-28 md:h-28 grayscale border border-ink/20 shrink-0"
              />
            ) : (
              <div className="w-20 h-20 md:w-28 md:h-28 bg-bone-warm border border-ink/20 inline-flex items-center justify-center font-display font-black text-xl shrink-0">
                STP
              </div>
            )}
            <div>
              <span className="kicker">Miembro · {String(athlete.strava_id).slice(-3).padStart(3, "0")}</span>
              <h1 className="display-section mt-2">{athlete.name}</h1>
              <div className="font-mono text-[11px] tracking-[0.1em] uppercase text-stone mt-2 flex flex-wrap items-center gap-2">
                <span>{athlete.city ?? "Caracas"}</span>
                <span className="opacity-50">·</span>
                <span className="text-club">Racha {streak}d</span>
                {athlete.last_sync_at && (
                  <>
                    <span className="opacity-50">·</span>
                    <span>
                      Sync {format(parseISO(athlete.last_sync_at as string), "d MMM HH:mm", { locale: es })}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-px bg-ink/10 -mx-4 md:mx-0 border-y md:border border-ink/10">
        <Stat label="Tiempo" value={fmtDuration(totalSec)} />
        <Stat label="Distancia" value={`${totalKm.toFixed(1)}`} suffix="km" />
        <Stat label="Elevación" value={`${totalElev}`} suffix="m" />
        <Stat label="Run" value={runs.length} />
        <Stat label="Gym" value={gym.length} />
      </section>

      {/* CHARTS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <WeeklyVolume data={weekly} />
        <HrChart data={hrSeries.slice(-15).reverse()} />
      </section>

      {/* MONTHLY CALENDAR with activity emoji */}
      <section>
        <div className="mb-5">
          <span className="kicker">Calendario mensual</span>
          <h2 className="display-h3 mt-2">Actividad</h2>
        </div>
        <ActivityCalendar days={heatmap} />
      </section>

      {/* HEATMAP — 90 días */}
      <section>
        <div className="mb-5">
          <span className="kicker">Rachas · 90 días</span>
          <h2 className="display-h3 mt-2">Heatmap</h2>
        </div>
        <StreakCalendar days={heatmap} />
      </section>

      {/* PRs */}
      <section>
        <div className="mb-5">
          <span className="kicker">Personal records</span>
          <h2 className="display-h3 mt-2">Tiempos</h2>
        </div>
        <div className="surface-paper p-5 md:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {PR_DISTANCES.map(d => {
              const pr = bestTimeForDistance(acts, d.meters);
              return (
                <div key={d.key} className="border-t border-ink pt-3">
                  <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-stone">{d.label}</div>
                  <div className="font-display font-black text-2xl md:text-3xl tabular-nums tracking-tight mt-2">
                    {pr ? fmtTime(pr.sec) : "—"}
                  </div>
                  <div className="font-mono text-[10px] tracking-[0.1em] uppercase text-stone mt-1">
                    {pr ? format(parseISO(pr.date), "d MMM yyyy", { locale: es }) : "Sin registro"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ROUTES */}
      {acts.some(a => a.summary_polyline) && (
        <section>
          <div className="mb-5">
            <span className="kicker">Rutas recientes</span>
            <h2 className="display-h3 mt-2">Trazos</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {acts
              .filter(a => a.summary_polyline)
              .slice(0, 8)
              .map(a => (
                <div key={a.id} className="surface-paper p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base shrink-0" aria-hidden>
                        {emojiForSport(a.sport_type || a.type)}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-stone truncate">
                        {format(parseISO(a.start_date), "d MMM", { locale: es })} · {labelForSport(a.sport_type || a.type)}
                      </span>
                    </div>
                  </div>
                  <div className="aspect-[2/1] bg-bone flex items-center justify-center text-club">
                    <RouteTrace polyline={a.summary_polyline} size={120} strokeColor="currentColor" />
                  </div>
                  <div className="text-xs font-display font-semibold truncate">{a.name}</div>
                  <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-graphite">
                    <span>{((a.distance ?? 0) / 1000).toFixed(2)} km</span>
                    <span>{fmtDuration(a.moving_time)}</span>
                    <span>{a.average_heartrate ? `${Math.round(a.average_heartrate)} bpm` : "—"}</span>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* RECENT BITÁCORA */}
      <section>
        <div className="mb-5">
          <span className="kicker">Bitácora</span>
          <h2 className="display-h3 mt-2">Últimas actividades</h2>
        </div>
        <div className="surface-paper">
          {/* desktop */}
          <div className="hidden md:block">
            <div className="grid grid-cols-[80px_120px_1fr_100px_100px_60px] gap-4 px-5 py-3 border-b border-ink/15 font-mono text-[10px] tracking-[0.12em] uppercase text-stone">
              <span>Fecha</span>
              <span>Tipo</span>
              <span>Nombre</span>
              <span className="text-right">Distancia</span>
              <span className="text-right">Tiempo</span>
              <span className="text-right">HR</span>
            </div>
            {acts.slice(0, 20).map(a => (
              <div
                key={a.id}
                className="grid grid-cols-[80px_120px_1fr_100px_100px_60px] gap-4 px-5 py-3 items-center border-b border-ink/8 last:border-0"
              >
                <span className="font-mono text-xs uppercase tracking-[0.08em] text-stone">
                  {format(parseISO(a.start_date), "d MMM", { locale: es })}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.08em] text-graphite flex items-center gap-1">
                  <span aria-hidden>{emojiForSport(a.sport_type || a.type)}</span>
                  <span>{labelForSport(a.sport_type || a.type)}</span>
                </span>
                <span className="text-sm truncate">{a.name}</span>
                <span className="font-mono text-sm text-right tabular-nums">{((a.distance ?? 0) / 1000).toFixed(2)} km</span>
                <span className="font-mono text-sm text-right tabular-nums">{fmtDuration(a.moving_time)}</span>
                <span className="font-mono text-sm text-right tabular-nums">
                  {a.average_heartrate ? Math.round(a.average_heartrate) : "—"}
                </span>
              </div>
            ))}
          </div>
          {/* mobile */}
          <div className="md:hidden divide-y divide-ink/10">
            {acts.slice(0, 20).map(a => (
              <div key={a.id} className="px-4 py-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-stone flex items-center gap-1">
                    <span aria-hidden>{emojiForSport(a.sport_type || a.type)}</span>
                    <span>{format(parseISO(a.start_date), "d MMM", { locale: es })} · {labelForSport(a.sport_type || a.type)}</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums">
                    {a.average_heartrate ? `${Math.round(a.average_heartrate)} bpm` : ""}
                  </span>
                </div>
                <div className="text-sm font-display font-semibold truncate">{a.name}</div>
                <div className="mt-2 flex items-center gap-4 font-mono text-xs tabular-nums">
                  <span>{((a.distance ?? 0) / 1000).toFixed(2)} km</span>
                  <span className="text-stone">·</span>
                  <span>{fmtDuration(a.moving_time)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, suffix }: { label: string; value: string | number; suffix?: string }) {
  return (
    <div className="bg-bone p-4 md:p-5">
      <div className="kicker-sm text-stone">{label}</div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-display font-black text-xl md:text-3xl tracking-tighter leading-none">{value}</span>
        {suffix && <span className="font-mono text-[10px] text-stone uppercase tracking-[0.1em]">{suffix}</span>}
      </div>
    </div>
  );
}
