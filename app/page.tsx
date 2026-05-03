import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";
import {
  Activity,
  Athlete,
  buildLeaderboard,
  buildHeatmap,
  buildPrTable,
  weekRange,
  fmtDuration
} from "@/lib/metrics";
import StreakCalendar from "@/components/StreakCalendar";
import Leaderboard from "@/components/Leaderboard";
import PrTable from "@/components/PrTable";
import PrRanking from "@/components/PrRanking";
import CompareChart from "@/components/CompareChart";
import ActivityCalendar from "@/components/ActivityCalendar";
import { AvilaSilhouette } from "@/components/brand/Logo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function loadData(): Promise<{ athletes: Athlete[]; activities: Activity[]; error: string | null }> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return { athletes: [], activities: [], error: "Faltan variables de entorno de Supabase" };
    }
    const sb = supabaseAdmin();
    const { data: athletes, error: aErr } = await sb
      .from("athletes")
      .select("id, strava_id, name, avatar_url")
      .order("name");
    if (aErr) return { athletes: [], activities: [], error: `Supabase athletes: ${aErr.message}` };
    const { data: activities, error: actErr } = await sb
      .from("activities")
      .select(
        "id, athlete_id, type, sport_type, name, start_date, moving_time, distance, total_elevation_gain, average_heartrate, max_heartrate, average_speed, kilojoules, summary_polyline"
      )
      .order("start_date", { ascending: false });
    if (actErr)
      return { athletes: (athletes ?? []) as Athlete[], activities: [], error: `Supabase activities: ${actErr.message}` };
    return {
      athletes: (athletes ?? []) as Athlete[],
      activities: (activities ?? []) as Activity[],
      error: null
    };
  } catch (e) {
    return { athletes: [], activities: [], error: (e as Error).message };
  }
}

export default async function Home() {
  const { athletes, activities, error } = await loadData();

  if (error) {
    return (
      <div className="surface-paper p-8 max-w-2xl mx-auto mt-8">
        <span className="kicker">Error</span>
        <h1 className="display-section mt-3 mb-4">No se pudo cargar el dashboard</h1>
        <p className="mono text-sm text-graphite mb-3">
          <span className="text-club">{error}</span>
        </p>
        <p className="text-sm text-graphite leading-relaxed">
          Verifica que las variables <code className="mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code className="mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> y{" "}
          <code className="mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code> estén configuradas, y que el SQL de{" "}
          <code className="mono text-xs">supabase/schema.sql</code> haya sido ejecutado.
        </p>
        <Link href="/connect" className="btn-club mt-6 inline-flex">
          Conectar Strava
        </Link>
      </div>
    );
  }

  const { start, end } = weekRange();
  const weekActs = activities.filter(a => {
    const d = new Date(a.start_date);
    return d >= start && d <= end;
  });

  const allTime = buildLeaderboard(athletes, activities);
  const week = buildLeaderboard(athletes, weekActs);
  const heatmap = buildHeatmap(activities, 91);
  const prRows = buildPrTable(athletes, activities);

  const totalSeconds = activities.reduce((s, a) => s + a.moving_time, 0);
  const totalGym = activities.filter(a =>
    ["WeightTraining", "Workout", "Crossfit", "Yoga", "Pilates"].includes(a.sport_type || a.type)
  ).length;
  const hrAll = activities.map(a => a.average_heartrate).filter((x): x is number => !!x);
  const avgHrAll = hrAll.length ? Math.round(hrAll.reduce((a, b) => a + b, 0) / hrAll.length) : null;

  const dateRange = `${start.toLocaleDateString("es-VE", { day: "2-digit", month: "short" }).toUpperCase()} → ${end
    .toLocaleDateString("es-VE", { day: "2-digit", month: "short" })
    .toUpperCase()}`;

  return (
    <div className="space-y-12 md:space-y-20">
      {/* HERO ─ surface-ink, editorial */}
      <section className="surface-ink relative overflow-hidden -mx-4 md:-mx-8 px-4 md:px-12 py-12 md:py-20">
        <div className="flex flex-col gap-8 md:gap-12">
          <div className="flex items-center justify-between">
            <span className="kicker text-club">Caracas · ESTD 2026</span>
            <span className="kicker hidden sm:block text-bone-warm">{dateRange}</span>
          </div>
          <h1 className="display-hero text-bone">
            Success
            <br />
            Through
            <br />
            <span className="text-club">Passion.</span>
          </h1>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <p className="text-bone-warm text-base md:text-lg max-w-md leading-relaxed">
              Métricas y rachas del club. Datos vivos de cada miembro vía Strava.
              <br />
              <span className="font-mono text-xs uppercase tracking-[0.12em] opacity-70">
                70% bone · 25% ink · 5% club
              </span>
            </p>
            <Link href="/connect" className="btn-club self-start md:self-end">
              + Invitar atleta
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 font-mono text-[10px] tracking-[0.12em] uppercase text-fog pt-6 border-t border-bone/15">
            <span>10.4806° N · 66.9036° W</span>
            <span className="hidden sm:block opacity-60">·</span>
            <span>+900 M ASL</span>
            <span className="hidden sm:block opacity-60">·</span>
            <span>
              {athletes.length.toString().padStart(3, "0")} miembros · {activities.length} sesiones
            </span>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-12 md:h-16 text-club/30 pointer-events-none">
          <AvilaSilhouette />
        </div>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-px bg-ink/10 -mx-4 md:mx-0 border-y md:border border-ink/10">
        <Kpi label="Atletas" value={athletes.length.toString().padStart(2, "0")} />
        <Kpi label="Sesiones" value={activities.length} />
        <Kpi label="Gym" value={totalGym} />
        <Kpi label="HR Club" value={avgHrAll ? `${avgHrAll}` : "—"} suffix={avgHrAll ? "bpm" : undefined} />
      </section>

      {/* WEEKLY LEADERBOARD + PR RANKING */}
      <section id="leaderboard" className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <div>
          <SectionHeader kicker="01 · Top semanal" title="Esta semana" meta={dateRange} />
          <Leaderboard rows={week} />
        </div>
        <div>
          <SectionHeader kicker="02 · Tiempos" title="Distancia" meta="Best estimated" />
          <PrRanking rows={prRows} />
        </div>
      </section>

      {/* COMPARE CHART */}
      <section id="compare">
        <SectionHeader kicker="03 · Comparativa" title="Cabeza a cabeza" meta="Cambia métrica + período" />
        <CompareChart athletes={athletes} activities={activities} />
      </section>

      {/* MONTHLY ACTIVITY CALENDAR */}
      <section>
        <SectionHeader kicker="04 · Calendario" title="Actividad del mes" meta="Por tipo" />
        <ActivityCalendar days={heatmap} />
      </section>

      {/* HEATMAP — 90 días */}
      <section>
        <SectionHeader kicker="05 · Rachas" title="Calendario del club" meta="Últimos 90 días" />
        <StreakCalendar days={heatmap} />
      </section>

      {/* PR TABLE — comparativa */}
      <section id="prs">
        <SectionHeader kicker="06 · Récords personales" title="Comparativa" meta="1K · 5K · 10K · 21K · 42K" />
        <PrTable rows={prRows} />
      </section>

      {/* HISTORICAL LEADERBOARD */}
      <section>
        <SectionHeader kicker="07 · Histórico" title="Ranking del club" meta="All time" />
        <Leaderboard rows={allTime} />
      </section>

      {/* CLOSING */}
      <section className="border-t border-ink/15 pt-8 pb-4 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <div>
          <span className="kicker">Tiempo total acumulado</span>
          <div className="display-section mt-2">{fmtDuration(totalSeconds)}</div>
        </div>
        <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-stone">Success Through Passion</span>
      </section>
    </div>
  );
}

function Kpi({ label, value, suffix }: { label: string; value: string | number; suffix?: string }) {
  return (
    <div className="bg-bone p-5 md:p-6">
      <div className="kicker-sm text-stone">{label}</div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display font-black text-3xl md:text-5xl tracking-tighter leading-none">{value}</span>
        {suffix && <span className="font-mono text-xs text-stone uppercase tracking-[0.1em]">{suffix}</span>}
      </div>
    </div>
  );
}

function SectionHeader({ kicker, title, meta }: { kicker: string; title: string; meta?: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-5 md:mb-7">
      <div>
        <div className="kicker">{kicker}</div>
        <h2 className="display-h3 mt-2">{title}</h2>
      </div>
      {meta && <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-stone">{meta}</span>}
    </div>
  );
}
