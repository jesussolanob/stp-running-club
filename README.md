# STP Running Club

App web privada que conecta cuentas de Strava de un grupo de amigos y muestra:

- Top semanal e histórico
- Calendario tipo heatmap con rachas por atleta y del club
- Ranking por distancia (1K, 5K, 10K, 21K, 42K) con mejor tiempo estimado
- Tabla comparativa de récords personales
- Métricas de FC promedio, sesiones de gym, volumen semanal

Stack: Next.js 15 (App Router) + TypeScript + Tailwind + Supabase + Recharts.

## 1. Crear app en Strava

1. Entra a https://www.strava.com/settings/api
2. Crea una app — `Authorization Callback Domain` = `localhost` (en dev) y tu dominio en prod
3. Copia `Client ID` y `Client Secret`

## 2. Crear proyecto en Supabase

1. https://supabase.com → nuevo proyecto
2. Abre el SQL Editor y ejecuta el contenido de [supabase/schema.sql](supabase/schema.sql)
3. Settings → API → copia `Project URL`, `anon key`, y `service_role key`

## 3. Variables de entorno

```bash
cp .env.example .env.local
```

Llena los valores de Strava + Supabase. `SYNC_SECRET` es cualquier string largo random.

## 4. Correr local

```bash
npm install
npm run dev
```

Abre http://localhost:3000

1. Click en **Conectar Strava** → cada amigo entra con su cuenta una sola vez
2. El sync inicial baja los últimos 6 meses de actividades
3. El dashboard se actualiza solo

## 5. Sync periódico

El endpoint `/api/sync` actualiza todas las cuentas. Protección: query param `?secret=$SYNC_SECRET`.

### En Vercel (recomendado)

`vercel.json` ya tiene un cron cada 6h. Edita la línea para reemplazar `REEMPLAZAR_CON_SYNC_SECRET` por el valor real (o usa una env var con `${SYNC_SECRET}` si la versión de Vercel lo permite).

### Manual / cron externo

```bash
curl "https://tu-dominio.com/api/sync?secret=TU_SECRET"
```

## Estructura

```
app/
  page.tsx                    Dashboard principal
  athlete/[id]/page.tsx       Detalle por atleta
  connect/page.tsx            Botón "conectar Strava"
  api/strava/callback/route.ts   OAuth callback + sync inicial
  api/sync/route.ts           Sync periódico
components/
  Leaderboard.tsx             Tabla de ranking
  StreakCalendar.tsx          Heatmap tipo GitHub
  PrTable.tsx                 Récords comparativos
  PrRanking.tsx               Ranking por distancia (con tabs)
  HrChart.tsx, WeeklyVolume.tsx
lib/
  strava.ts                   OAuth, fetch, refresh
  supabase.ts                 Clientes Supabase
  metrics.ts                  Toda la lógica de métricas y rankings
supabase/
  schema.sql                  Schema base v1
  schema_v2_groups_challenges.sql   Migración futura — multi-grupos + retos
docs/
  ROADMAP.md                  Roadmap y diseño v2/v3
```

## Próximos pasos

Ver [docs/ROADMAP.md](docs/ROADMAP.md) — la v2 ya tiene el schema listo para convertir la app en una plataforma de **grupos con retos** donde cualquiera crea un grupo, invita amigos y los rete por métricas configurables.

## Métricas implementadas

| Métrica                          | Dónde aparece              |
|----------------------------------|----------------------------|
| Tiempo total entrenado           | Leaderboard (semana + all) |
| Distancia total                  | Leaderboard, atleta        |
| Sesiones totales                 | KPIs, leaderboard          |
| Sesiones de gym                  | KPI, leaderboard           |
| Sesiones de running              | Atleta                     |
| FC promedio                      | KPI, leaderboard, chart    |
| Elevación acumulada              | Atleta                     |
| Días activos                     | Heatmap                    |
| Racha actual (días consecutivos) | Leaderboard, atleta        |
| PR 1K / 5K / 10K / 21K / 42K     | Tabla, ranking             |
| Volumen semanal (8 sem)          | Atleta                     |
| HR por sesión (30 días)          | Atleta                     |

## Notas

- Los **PRs** se calculan con tiempo proyectado proporcional desde la actividad más cercana (Strava no expone los `best_efforts` en `/athlete/activities` — para precisión real habría que pegarle a `/activities/{id}` por cada actividad de carrera).
- El sync usa `after=last_sync_at - 1 día` para coger ediciones recientes. Strava rate limit: 200 req/15min, 2000/día — más que suficiente para un grupo.
- Privacidad: todas las actividades visibles en Strava lo serán en la app. Las marcadas como privadas en Strava no llegan al sync.
