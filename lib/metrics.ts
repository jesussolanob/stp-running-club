import { differenceInCalendarDays, format, startOfWeek, endOfWeek, subDays, eachDayOfInterval, parseISO } from "date-fns";
import { GYM_TYPES, RUN_TYPES } from "./strava";

export type Activity = {
  id: number;
  athlete_id: string;
  type: string;
  sport_type: string;
  name: string;
  start_date: string;
  moving_time: number;
  distance: number;
  total_elevation_gain: number;
  average_heartrate: number | null;
  max_heartrate: number | null;
  average_speed: number | null;
  kilojoules: number | null;
  summary_polyline?: string | null;
};

export type Athlete = {
  id: string;
  strava_id: number;
  name: string;
  avatar_url: string | null;
};

export type LeaderRow = {
  athlete: Athlete;
  totalSeconds: number;
  totalKm: number;
  totalElev: number;
  sessions: number;
  runSessions: number;
  gymSessions: number;
  avgHr: number | null;
  daysActive: number;
  currentStreak: number;
};

export const PR_DISTANCES = [
  { key: "1k", label: "1 km", meters: 1000 },
  { key: "5k", label: "5 km", meters: 5000 },
  { key: "10k", label: "10 km", meters: 10000 },
  { key: "21k", label: "21 km", meters: 21097 },
  { key: "42k", label: "42 km", meters: 42195 }
] as const;

export type PrKey = typeof PR_DISTANCES[number]["key"];

export function fmtDuration(sec: number) {
  if (!sec) return "0m";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function fmtPace(secPerKm: number) {
  if (!isFinite(secPerKm) || secPerKm <= 0) return "—";
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, "0")} /km`;
}

export function fmtTime(sec: number) {
  if (!sec) return "—";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.round(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function weekRange(now = new Date()) {
  return {
    start: startOfWeek(now, { weekStartsOn: 1 }),
    end: endOfWeek(now, { weekStartsOn: 1 })
  };
}

export function buildLeaderboard(athletes: Athlete[], activities: Activity[]): LeaderRow[] {
  const byAthlete = new Map<string, Activity[]>();
  for (const a of activities) {
    if (!byAthlete.has(a.athlete_id)) byAthlete.set(a.athlete_id, []);
    byAthlete.get(a.athlete_id)!.push(a);
  }

  return athletes
    .map(athlete => {
      const acts = byAthlete.get(athlete.id) ?? [];
      const totalSeconds = acts.reduce((s, a) => s + a.moving_time, 0);
      const totalMeters = acts.reduce((s, a) => s + (a.distance ?? 0), 0);
      const totalElev = acts.reduce((s, a) => s + (a.total_elevation_gain ?? 0), 0);
      const runSessions = acts.filter(a => RUN_TYPES.has(a.sport_type || a.type)).length;
      const gymSessions = acts.filter(a => GYM_TYPES.has(a.sport_type || a.type)).length;
      const hrValues = acts.map(a => a.average_heartrate).filter((x): x is number => !!x);
      const avgHr = hrValues.length ? Math.round(hrValues.reduce((a, b) => a + b, 0) / hrValues.length) : null;
      const dates = new Set(acts.map(a => a.start_date.slice(0, 10)));
      const daysActive = dates.size;
      const currentStreak = computeStreak(dates);
      return {
        athlete,
        totalSeconds,
        totalKm: totalMeters / 1000,
        totalElev,
        sessions: acts.length,
        runSessions,
        gymSessions,
        avgHr,
        daysActive,
        currentStreak
      };
    })
    .sort((a, b) => b.totalSeconds - a.totalSeconds);
}

export function computeStreak(activeDates: Set<string>) {
  let streak = 0;
  let cursor = new Date();
  while (true) {
    const key = format(cursor, "yyyy-MM-dd");
    if (activeDates.has(key)) {
      streak += 1;
      cursor = subDays(cursor, 1);
    } else {
      if (streak === 0 && format(new Date(), "yyyy-MM-dd") === key) {
        cursor = subDays(cursor, 1);
        continue;
      }
      break;
    }
  }
  return streak;
}

export type HeatmapDay = { date: string; minutes: number; topSport: string | null };

export function buildHeatmap(activities: Activity[], rangeDays = 91): HeatmapDay[] {
  const today = new Date();
  const start = subDays(today, rangeDays - 1);
  const days = eachDayOfInterval({ start, end: today });
  const minByDay = new Map<string, number>();
  const sportByDay = new Map<string, Map<string, number>>();
  for (const a of activities) {
    const k = a.start_date.slice(0, 10);
    minByDay.set(k, (minByDay.get(k) ?? 0) + a.moving_time / 60);
    const sport = a.sport_type || a.type || "";
    if (!sportByDay.has(k)) sportByDay.set(k, new Map());
    const m = sportByDay.get(k)!;
    m.set(sport, (m.get(sport) ?? 0) + a.moving_time);
  }
  return days.map(d => {
    const k = format(d, "yyyy-MM-dd");
    const sportMap = sportByDay.get(k);
    let topSport: string | null = null;
    if (sportMap) {
      let max = 0;
      for (const [s, sec] of sportMap) {
        if (sec > max) {
          max = sec;
          topSport = s;
        }
      }
    }
    return { date: k, minutes: Math.round(minByDay.get(k) ?? 0), topSport };
  });
}

export function activitiesByWeek(activities: Activity[], weeks = 8) {
  const today = new Date();
  const buckets: Record<string, { week: string; minutes: number; km: number }> = {};
  for (let i = weeks - 1; i >= 0; i--) {
    const ref = subDays(today, i * 7);
    const ws = startOfWeek(ref, { weekStartsOn: 1 });
    const key = format(ws, "yyyy-'W'II");
    buckets[key] = { week: format(ws, "dd MMM"), minutes: 0, km: 0 };
  }
  for (const a of activities) {
    const ws = startOfWeek(parseISO(a.start_date), { weekStartsOn: 1 });
    const key = format(ws, "yyyy-'W'II");
    if (buckets[key]) {
      buckets[key].minutes += a.moving_time / 60;
      buckets[key].km += (a.distance ?? 0) / 1000;
    }
  }
  return Object.values(buckets).map(b => ({
    week: b.week,
    minutes: Math.round(b.minutes),
    km: Math.round(b.km * 10) / 10
  }));
}

export function bestTimeForDistance(activities: Activity[], meters: number): { sec: number; activityId: number; date: string } | null {
  const eligible = activities.filter(a => {
    const kind = a.sport_type || a.type;
    return RUN_TYPES.has(kind) && a.distance >= meters * 0.98 && a.moving_time > 0;
  });
  let best: { sec: number; activityId: number; date: string } | null = null;
  for (const a of eligible) {
    const estimated = (a.moving_time / a.distance) * meters;
    if (!best || estimated < best.sec) {
      best = { sec: estimated, activityId: a.id, date: a.start_date };
    }
  }
  return best;
}

export type PrCell = { sec: number; date: string; activityId: number } | null;

export function buildPrTable(athletes: Athlete[], activities: Activity[]) {
  const byAthlete = new Map<string, Activity[]>();
  for (const a of activities) {
    if (!byAthlete.has(a.athlete_id)) byAthlete.set(a.athlete_id, []);
    byAthlete.get(a.athlete_id)!.push(a);
  }
  return athletes.map(athlete => {
    const acts = byAthlete.get(athlete.id) ?? [];
    const prs: Record<PrKey, PrCell> = {} as Record<PrKey, PrCell>;
    for (const d of PR_DISTANCES) {
      prs[d.key] = bestTimeForDistance(acts, d.meters);
    }
    return { athlete, prs };
  });
}

export function rankByDistance(
  rows: { athlete: Athlete; prs: Record<PrKey, PrCell> }[],
  key: PrKey
) {
  return rows
    .filter(r => r.prs[key])
    .sort((a, b) => (a.prs[key]!.sec - b.prs[key]!.sec))
    .map((r, i) => ({ pos: i + 1, athlete: r.athlete, pr: r.prs[key]! }));
}

export function daysSince(dateStr: string) {
  return differenceInCalendarDays(new Date(), parseISO(dateStr));
}
