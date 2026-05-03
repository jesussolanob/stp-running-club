import { NextResponse } from "next/server";
import { exchangeCodeForToken, fetchActivities } from "@/lib/strava";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  if (error) return NextResponse.redirect(new URL(`/connect?error=${error}`, req.url));
  if (!code) return NextResponse.redirect(new URL("/connect?error=missing_code", req.url));

  const token = await exchangeCodeForToken(code);
  const ath = token.athlete!;
  const sb = supabaseAdmin();

  const { data: athlete, error: upsertErr } = await sb
    .from("athletes")
    .upsert(
      {
        strava_id: ath.id,
        name: `${ath.firstname} ${ath.lastname}`.trim(),
        avatar_url: ath.profile_medium ?? ath.profile ?? null,
        city: ath.city ?? null,
        sex: ath.sex ?? null,
        access_token: token.access_token,
        refresh_token: token.refresh_token,
        expires_at: new Date(token.expires_at * 1000).toISOString()
      },
      { onConflict: "strava_id" }
    )
    .select()
    .single();

  if (upsertErr || !athlete) {
    return NextResponse.redirect(new URL(`/connect?error=db`, req.url));
  }

  // Pull histórico inicial (últimos ~6 meses)
  const sixMonthsAgo = Math.floor(Date.now() / 1000) - 60 * 60 * 24 * 180;
  try {
    const acts = await fetchActivities(token.access_token, sixMonthsAgo);
    if (acts.length) {
      const rows = acts.map(a => ({
        id: a.id,
        athlete_id: athlete.id,
        name: a.name,
        type: a.type,
        sport_type: a.sport_type,
        start_date: a.start_date,
        start_date_local: a.start_date_local,
        moving_time: a.moving_time,
        elapsed_time: a.elapsed_time,
        distance: a.distance,
        total_elevation_gain: a.total_elevation_gain,
        average_heartrate: a.average_heartrate ?? null,
        max_heartrate: a.max_heartrate ?? null,
        average_speed: a.average_speed ?? null,
        max_speed: a.max_speed ?? null,
        kilojoules: a.kilojoules ?? null,
        suffer_score: a.suffer_score ?? null,
        summary_polyline: a.map?.summary_polyline ?? null,
        start_lat: a.start_latlng?.[0] ?? null,
        start_lng: a.start_latlng?.[1] ?? null,
        raw: a as unknown as Record<string, unknown>
      }));
      await sb.from("activities").upsert(rows, { onConflict: "id" });
    }
    await sb.from("athletes").update({ last_sync_at: new Date().toISOString() }).eq("id", athlete.id);
  } catch (e) {
    console.error("initial sync error", e);
  }

  return NextResponse.redirect(new URL(`/?connected=${encodeURIComponent(athlete.name)}`, req.url));
}
