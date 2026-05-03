-- STP Running Club — Schema v2 (futuro)
-- Extiende la app a multi-grupos con retos y suscripciones.
-- Aplicar SOBRE el schema base — todo es aditivo, no destructivo.

------------------------------------------------------------
-- GRUPOS
------------------------------------------------------------
create table if not exists groups (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  description text,
  cover_url text,
  visibility text not null default 'private', -- 'private' | 'unlisted' | 'public'
  invite_code text unique,
  created_by uuid references athletes(id),
  created_at timestamptz default now()
);

create table if not exists group_members (
  group_id uuid references groups(id) on delete cascade,
  athlete_id uuid references athletes(id) on delete cascade,
  role text not null default 'member', -- 'owner' | 'admin' | 'member'
  joined_at timestamptz default now(),
  primary key (group_id, athlete_id)
);

create index if not exists idx_group_members_athlete on group_members(athlete_id);

------------------------------------------------------------
-- RETOS
------------------------------------------------------------
-- Un reto vive dentro de un grupo y mide una métrica entre sus miembros
create table if not exists challenges (
  id uuid primary key default uuid_generate_v4(),
  group_id uuid not null references groups(id) on delete cascade,
  title text not null,
  description text,
  -- Tipo de reto:
  --  'total_distance'      -> sumar km en el período
  --  'total_time'          -> sumar minutos
  --  'total_elevation'     -> sumar metros de elevación
  --  'session_count'       -> contar sesiones (con filtro de tipo opcional)
  --  'longest_streak'      -> días consecutivos con actividad
  --  'fastest_distance'    -> mejor tiempo en X metros (1k/5k/10k/21k/42k)
  --  'gym_sessions'        -> sesiones de gym
  metric text not null,
  sport_filter text[],            -- ej: ['Run','TrailRun'] o null = todos
  target_meters int,              -- para fastest_distance
  goal_value numeric,              -- meta absoluta (opcional, p.ej. 100 km)
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  prize text,                      -- texto libre, "café del lunes"
  created_by uuid references athletes(id),
  created_at timestamptz default now()
);

create index if not exists idx_challenges_group on challenges(group_id);
create index if not exists idx_challenges_period on challenges(starts_at, ends_at);

create table if not exists challenge_participants (
  challenge_id uuid references challenges(id) on delete cascade,
  athlete_id uuid references athletes(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (challenge_id, athlete_id)
);

------------------------------------------------------------
-- VISTAS DE RANKING (calculan en vivo desde activities)
------------------------------------------------------------

-- Ranking por reto (suma simple — se filtra por tipo en la app)
create or replace view v_challenge_progress as
select
  c.id as challenge_id,
  cp.athlete_id,
  count(act.id) as sessions,
  coalesce(sum(act.moving_time), 0) as total_seconds,
  coalesce(sum(act.distance), 0) as total_meters,
  coalesce(sum(act.total_elevation_gain), 0) as total_elev,
  min(act.start_date) as first_activity,
  max(act.start_date) as last_activity
from challenges c
join challenge_participants cp on cp.challenge_id = c.id
left join activities act
  on act.athlete_id = cp.athlete_id
  and act.start_date >= c.starts_at
  and act.start_date <= c.ends_at
  and (c.sport_filter is null or act.sport_type = any(c.sport_filter))
group by c.id, cp.athlete_id;

-- Ranking de grupo (totales por miembro, sin período)
create or replace view v_group_totals as
select
  gm.group_id,
  gm.athlete_id,
  count(act.id) as sessions,
  coalesce(sum(act.moving_time), 0) as total_seconds,
  coalesce(sum(act.distance), 0) as total_meters
from group_members gm
left join activities act on act.athlete_id = gm.athlete_id
group by gm.group_id, gm.athlete_id;

------------------------------------------------------------
-- MIGRACIÓN OPCIONAL — crear el grupo "STP" automático
------------------------------------------------------------
insert into groups (slug, name, description, visibility)
values ('stp', 'STP Running Club', 'Grupo original — todos los atletas', 'unlisted')
on conflict (slug) do nothing;

-- Suscribir todos los atletas existentes al grupo STP
insert into group_members (group_id, athlete_id, role)
select g.id, a.id, 'member'
from groups g
cross join athletes a
where g.slug = 'stp'
on conflict do nothing;
