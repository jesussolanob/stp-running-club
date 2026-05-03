import {
  Activity as ActivityIcon,
  Bike,
  Dumbbell,
  Footprints,
  Mountain,
  Snowflake,
  Waves,
  Wind,
  type LucideIcon
} from "lucide-react";

export function iconForSport(sport: string | null | undefined): LucideIcon {
  const s = (sport || "").toLowerCase();
  if (s.includes("run")) return Footprints;
  if (s.includes("ride") || s.includes("bike") || s.includes("cycl")) return Bike;
  if (s.includes("weight") || s.includes("workout") || s.includes("crossfit")) return Dumbbell;
  if (s.includes("yoga") || s.includes("pilates")) return Wind;
  if (s.includes("swim")) return Waves;
  if (s.includes("hike") || s.includes("trail")) return Mountain;
  if (s.includes("ski") || s.includes("snow")) return Snowflake;
  return ActivityIcon;
}

export function emojiForSport(sport: string | null | undefined): string {
  const s = (sport || "").toLowerCase();
  if (s.includes("trail")) return "⛰️";
  if (s.includes("run")) return "🏃";
  if (s.includes("ride") || s.includes("bike") || s.includes("cycl")) return "🚴";
  if (s.includes("weight") || s.includes("workout") || s.includes("crossfit")) return "🏋️";
  if (s.includes("yoga")) return "🧘";
  if (s.includes("pilates")) return "🤸";
  if (s.includes("swim")) return "🏊";
  if (s.includes("hike")) return "🥾";
  if (s.includes("walk")) return "🚶";
  if (s.includes("ski") || s.includes("snow")) return "⛷️";
  if (s.includes("row")) return "🚣";
  return "•";
}

export function labelForSport(sport: string | null | undefined): string {
  const s = (sport || "").toLowerCase();
  if (s.includes("trailrun")) return "Trail";
  if (s.includes("virtualrun")) return "Run virtual";
  if (s.includes("run")) return "Run";
  if (s.includes("ride") || s.includes("bike")) return "Ride";
  if (s.includes("weighttraining")) return "Pesas";
  if (s.includes("workout")) return "Workout";
  if (s.includes("crossfit")) return "Crossfit";
  if (s.includes("yoga")) return "Yoga";
  if (s.includes("pilates")) return "Pilates";
  if (s.includes("swim")) return "Swim";
  if (s.includes("hike")) return "Hike";
  if (s.includes("walk")) return "Walk";
  return sport || "Otro";
}
