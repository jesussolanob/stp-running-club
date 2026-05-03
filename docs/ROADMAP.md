# Roadmap — STP Running Club

## v1 (entregado ahora) — grupo único privado
- OAuth con Strava, sync automático cada 6h
- Dashboard con leaderboard semanal e histórico
- Calendario tipo heatmap (rachas) — últimos 90 días
- Ranking por distancia (1K, 5K, 10K, 21K, 42K) con mejor tiempo estimado
- Tabla comparativa de récords personales
- Página por atleta: KPIs, calendario, gráfico HR, volumen semanal, lista de actividades

## v2 — multi-grupos + retos (estructura ya lista)

Archivo: [supabase/schema_v2_groups_challenges.sql](../supabase/schema_v2_groups_challenges.sql)

### Modelo de datos nuevo
- **groups**: cualquiera puede crear un grupo (público / unlisted / privado con invite code)
- **group_members**: athlete pertenece a N grupos con un rol (owner/admin/member)
- **challenges**: un reto vive dentro de un grupo, define una métrica, un período, y opcionalmente una meta numérica o un tipo de deporte
- **challenge_participants**: athletes opt-in a cada reto
- **v_challenge_progress**: vista que calcula ranking de cada reto en vivo desde `activities`

### Tipos de reto soportados (campo `metric`)
| metric             | qué mide                                   |
|--------------------|--------------------------------------------|
| total_distance     | km acumulados en el período                |
| total_time         | tiempo móvil acumulado                     |
| total_elevation    | metros de elevación                        |
| session_count      | número de sesiones (filtrable por deporte) |
| longest_streak     | días consecutivos con actividad            |
| fastest_distance   | mejor tiempo en `target_meters`            |
| gym_sessions       | sesiones de fuerza/yoga/etc                |

### Páginas nuevas a construir
- `/groups` — lista de grupos del usuario + crear nuevo
- `/g/[slug]` — dashboard del grupo (leaderboard de miembros)
- `/g/[slug]/challenges` — listado de retos activos / pasados
- `/g/[slug]/challenges/[id]` — ranking en vivo del reto
- `/g/[slug]/join?code=...` — entrar con invite code
- `/api/groups/create`, `/api/challenges/create`, `/api/challenges/[id]/join`

### Flujo de UX
1. Usuario A crea grupo "Running Caracas" → recibe invite code
2. Comparte link `/g/running-caracas/join?code=XXXX` → amigos se suscriben
3. A crea reto "Maratón de mayo — quien acumule más km en mayo" (`metric=total_distance`, `sport_filter=['Run','TrailRun']`)
4. Miembros del grupo opt-in al reto (no es automático — un reto puede no aplicar a todos)
5. Dashboard del reto muestra ranking en vivo con barras de progreso hacia la meta

### Aspectos sin resolver (para definir antes de v2)
- ¿Quién puede ver un grupo `unlisted`? Solo con link; OK.
- ¿Privacidad de actividades? En v1 todo es visible al grupo. En v2 se podría agregar `activities.privacy` por sesión.
- ¿Retos automáticos recurrentes? (ej. "top semanal" cada lunes) — requiere tabla `challenge_templates` + cron.
- ¿Notificaciones cuando alguien te pasa en el ranking? — decidir email vs WhatsApp vs in-app.
- ¿Apuestas/premios? Solo texto libre por ahora; nada financiero.

## v3 (ideas)
- Webhooks de Strava → ranking actualizado al instante (en vez de cron 6h)
- Logros y badges (primera 5K, 100km en un mes, racha 30 días)
- Comentarios y kudos internos del grupo
- Comparador 1-vs-1 (head to head) entre dos miembros
- Exportar el ranking del grupo a imagen para compartir
