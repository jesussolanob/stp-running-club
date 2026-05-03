-- STP Running Club — schema base
-- Ejecutar en el SQL Editor de Supabase

create extension if not exists "uuid-ossp";

create table if not exists athletes (
  id uuid primary key default uuid_generate_v4(),
  strava_id bigint unique not null,
  name text not null,
  avatar_url text,
  city text,
  sex text,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  last_sync_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists activities (
  id bigint primary key,
  athlete_id uuid not null references athletes(id) on delete cascade,
  name text,
  type text,
  sport_type text,
  start_date timestamptz not null,
  start_date_local timestamptz,
  moving_time int not null,
  elapsed_time int,
  distance numeric not null default 0,
  total_elevation_gain numeric default 0,
  average_heartrate numeric,
  max_heartrate numeric,
  average_speed numeric,
  max_speed numeric,
  kilojoules numeric,
  suffer_score numeric,
  raw jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_activities_athlete on activities(athlete_id);
create index if not exists idx_activities_start on activities(start_date desc);
create index if not exists idx_activities_type on activities(sport_type);

-- Vista agregada útil
create or replace view v_athlete_totals as
select
  a.id as athlete_id,
  a.name,
  count(act.id) as sessions,
  coalesce(sum(act.moving_time), 0) as total_moving_time,
  coalesce(sum(act.distance), 0) as total_distance,
  coalesce(sum(act.total_elevation_gain), 0) as total_elev,
  avg(act.average_heartrate) as avg_hr
from athletes a
left join activities act on act.athlete_id = a.id
group by a.id, a.name;
