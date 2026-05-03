const STRAVA_API = "https://www.strava.com/api/v3";
const STRAVA_OAUTH = "https://www.strava.com/oauth/token";

export type StravaTokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  athlete?: {
    id: number;
    firstname: string;
    lastname: string;
    profile?: string;
    profile_medium?: string;
    sex?: string;
    city?: string;
  };
};

export type StravaActivity = {
  id: number;
  name: string;
  type: string;
  sport_type: string;
  start_date: string;
  start_date_local: string;
  moving_time: number;
  elapsed_time: number;
  distance: number;
  total_elevation_gain: number;
  average_heartrate?: number;
  max_heartrate?: number;
  average_speed?: number;
  max_speed?: number;
  kilojoules?: number;
  suffer_score?: number;
  athlete: { id: number };
  start_latlng?: [number, number] | null;
  end_latlng?: [number, number] | null;
  map?: {
    id?: string;
    summary_polyline?: string | null;
    polyline?: string | null;
  };
};

export function buildAuthorizeUrl(state: string) {
  const url = new URL("https://www.strava.com/oauth/authorize");
  url.searchParams.set("client_id", process.env.STRAVA_CLIENT_ID!);
  url.searchParams.set("redirect_uri", process.env.STRAVA_REDIRECT_URI!);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("approval_prompt", "auto");
  url.searchParams.set("scope", "read,activity:read_all,profile:read_all");
  url.searchParams.set("state", state);
  return url.toString();
}

export async function exchangeCodeForToken(code: string): Promise<StravaTokenResponse> {
  const res = await fetch(STRAVA_OAUTH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      code,
      grant_type: "authorization_code"
    })
  });
  if (!res.ok) throw new Error(`Strava token exchange failed: ${await res.text()}`);
  return res.json();
}

export async function refreshAccessToken(refreshToken: string): Promise<StravaTokenResponse> {
  const res = await fetch(STRAVA_OAUTH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: refreshToken
    })
  });
  if (!res.ok) throw new Error(`Strava refresh failed: ${await res.text()}`);
  return res.json();
}

export async function fetchActivities(
  accessToken: string,
  afterEpoch?: number
): Promise<StravaActivity[]> {
  const all: StravaActivity[] = [];
  let page = 1;
  while (true) {
    const url = new URL(`${STRAVA_API}/athlete/activities`);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));
    if (afterEpoch) url.searchParams.set("after", String(afterEpoch));
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!res.ok) throw new Error(`Strava activities fetch failed: ${await res.text()}`);
    const batch = (await res.json()) as StravaActivity[];
    all.push(...batch);
    if (batch.length < 100) break;
    page += 1;
    if (page > 20) break;
  }
  return all;
}

export const GYM_TYPES = new Set([
  "WeightTraining",
  "Workout",
  "Crossfit",
  "Yoga",
  "Pilates"
]);

export const RUN_TYPES = new Set(["Run", "TrailRun", "VirtualRun"]);
