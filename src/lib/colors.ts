import { Terrain } from "@/core/types";

export const COLORS = {
  open: "rgba(128,128,128,0.10)",
  wall: "#5F5E5A",
  mud: "#A0724A",
  water: "#378ADD",
  visited: "rgba(127,119,221,0.55)",
  frontier: "#1FA8B8",
  player: "#4B43C4",
  ghost: "#C77A0A",
  path: "#EF9F27",
  start: "#1D9E75",
  end: "#E24B4A",
} as const;

export function terrainColor(t: number): string {
  switch (t) {
    case Terrain.Wall:
      return COLORS.wall;
    case Terrain.Mud:
      return COLORS.mud;
    case Terrain.Water:
      return COLORS.water;
    default:
      return COLORS.open;
  }
}

/** Heatmap colour: 0 = explored first (pale yellow), 1 = explored last (deep purple). */
export function heatColor(t: number): string {
  const x = Math.min(1, Math.max(0, t));
  return `hsl(${Math.round(55 + x * 215)} 70% ${Math.round(78 - x * 38)}%)`;
}
