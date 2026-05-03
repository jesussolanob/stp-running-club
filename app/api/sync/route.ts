import { NextResponse } from "next/server";
import { fetchActivities, refreshAccessToken } from "@/lib/strava";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("secret") ?? req.headers.get("x-sync-secret");
  if (secret !== process.env.SYNC_SECRET) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const sb = supabaseAdmin();
  const { data: athletes, error } = await sb.from("athletes").select("*");
  if (error || !athletes) return NextResponse.json({ ok: false, error: error?.message }, { status: 500 });

  const results: Array<{ name: string; pulled: number; error?: string }> = [];

  for (const a of athletes) {
    try {
      let access = a.access_token as string;
      const expires = new Date(a.expires_at as string).getTime() / 1000;
      if (expires < Date.now() / 1000 + 60) {
        const refreshed = await refreshAccessToken(a.refresh_token as string);
        access = refreshed.access_token;
        await sb
          .from("athletes")
          .update({
            access_token: refreshed.access_token,
            refresh_token: refreshed.refresh_token,
            expires_at: new Date(refreshed.expires_at * 1000).toISOString()
          })
          .eq("id", a.id);
      }

      const after = a.last_sync_at
        ? Math.floor(new Date(a.last_sync_at as string).getTime() / 1000) - 60 * 60 * 24
        : Math.floor(Date.now() / 1000) - 60 * 60 * 24 * 30;

      const acts = await fetchActivities(access, after);
      if (acts.length) {
        const rows = acts.map(act => ({
          id: act.id,
          athlete_id: a.id,
          name: act.name,
          type: act.type,
          sport_type: act.sport_type,
          start_date: act.start_date,
          start_date_local: act.start_date_local,
          moving_time: act.moving_time,
          elapsed_time: act.elapsed_time,
          distance: act.distance,
          total_elevation_gain: act.total_elevation_gain,
          average_heartrate: act.average_heartrate ?? null,
          max_heartrate: act.max_heartrate ?? null,
          average_speed: act.average_speed ?? null,
          max_speed: act.max_speed ?? null,
          kilojoules: act.kilojoules ?? null,
          suffer_score: act.suffer_score ?? null,
          summary_polyline: act.map?.summary_polyline ?? null,
          start_lat: act.start_latlng?.[0] ?? null,
          start_lng: act.start_latlng?.[1] ?? null,
          raw: act as unknown as Record<string, unknown>
        }));
        await sb.from("activities").upsert(rows, { onConflict: "id" });
      }
      await sb.from("athletes").update({ last_sync_at: new Date().toISOString() }).eq("id", a.id);
      results.push({ name: a.name as string, pulled: acts.length });
    } catch (e) {
      results.push({ name: a.name as string, pulled: 0, error: (e as Error).message });
    }
  }

  return NextResponse.json({ ok: true, results });
}
