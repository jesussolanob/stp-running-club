-- Migration 002 — agregar geometría de rutas a las actividades
-- Ejecutar en SQL Editor de Supabase

alter table activities
  add column if not exists summary_polyline text,
  add column if not exists start_lat double precision,
  add column if not exists start_lng double precision;

create index if not exists idx_activities_has_polyline
  on activities ((summary_polyline is not null));
