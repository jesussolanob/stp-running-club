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
import { Activity as ActivityIcon, Users, Heart, Dumbbell } from "lucide-react";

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
      .select("id, athlete_id, type, sport_type, name, start_date, moving_time, distance, total_elevation_gain, average_heartrate, max_heartrate, average_speed, kilojoules")
      .order("start_date", { ascending: false });
    if (actErr) return { athletes: (athletes ?? []) as Athlete[], activities: [], error: `Supabase activities: ${actErr.message}` };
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
      <div className="card p-8 max-w-2xl mx-auto mt-10">
        <h1 className="text-2xl font-bold mb-3">No se pudo cargar el dashboard</h1>
        <p className="text-slate-400 mb-4 text-sm">Error: <code className="text-stp-orange">{error}</code></p>
        <p className="text-slate-400 text-sm">
          Verifica en Vercel que las variables de entorno <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> y <code>SUPABASE_SERVICE_ROLE_KEY</code> estén configuradas,
          y que el SQL de <code>supabase/schema.sql</code> haya sido ejecutado.
        </p>
        <Link href="/connect" className="btn-strava mt-6 inline-flex">Conectar Strava</Link>
      </div>
    );
  }

  const { start, end } = weekRange();

  const weekActs = activities.filter(a => {
    const d = new Date(a.start_date);
    return d >= start && d <= end;
  });

  const all = buildLeaderboard(athletes, activities);
  const week = buildLeaderboard(athletes, weekActs);
  const heatmap = buildHeatmap(activities, 91);
  const prRows = buildPrTable(athletes, activities);

  const totalSeconds = activities.reduce((s, a) => s + a.moving_time, 0);
  const totalGym = activities.filter(a => ["WeightTraining", "Workout", "Crossfit", "Yoga", "Pilates"].includes(a.sport_type || a.type)).length;
  const hrAll = activities.map(a => a.average_heartrate).filter((x): x is number => !!x);
  const avgHrAll = hrAll.length ? Math.round(hrAll.reduce((a, b) => a + b, 0) / hrAll.length) : null;

  return (
    <div className="space-y-6">
      <section className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight">
            STP <span className="text-stp-orange">Running</span> Club
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Métricas y rachas del grupo · semana del {start.toLocaleDateString("es-VE")} al {end.toLocaleDateString("es-VE")}
          </p>
        </div>
        <Link href="/connect" className="btn-strava">+ Invitar atleta</Link>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Kpi icon={<Users size={16} />} label="Atletas" value={athletes.length} />
        <Kpi icon={<ActivityIcon size={16} />} label="Sesiones totales" value={activities.length} />
        <Kpi icon={<Dumbbell size={16} />} label="Sesiones de gym" value={totalGym} />
        <Kpi icon={<Heart size={16} />} label="HR promedio club" value={avgHrAll ? `${avgHrAll} bpm` : "—"} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Leaderboard rows={week} title="Top semanal" />
        <PrRanking rows={prRows} />
      </section>

      <section>
        <StreakCalendar days={heatmap} title="Actividad del club — últimos 90 días" />
      </section>

      <section>
        <PrTable rows={prRows} />
      </section>

      <section>
        <Leaderboard rows={all} title="Ranking histórico (todo el tiempo)" />
      </section>

      <section className="text-xs text-slate-500 text-center">
        Tiempo total acumulado del club: <strong className="text-slate-300">{fmtDuration(totalSeconds)}</strong>
      </section>
    </div>
  );
}

function Kpi({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-slate-400 text-xs">
        {icon}
        {label}
      </div>
      <div className="text-2xl font-bold mt-1">{value}</div>
    </div>
  );
}
