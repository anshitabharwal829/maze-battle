import { AlgorithmName, Grid, HeuristicName } from "@/core/types";
import { ALGORITHMS } from "@/core/algorithms";
import type { Brush } from "@/hooks/useGridEditor";
import type { RaceStatus } from "@/components/controls/Toolbar";

const KEY = "maze-battle:session:v1";

export interface Session {
  grid: { width: number; height: number; cells: number[]; start: number; end: number };
  brush: Brush;
  racers: AlgorithmName[];
  diagonal: boolean;
  heuristic: HeuristicName;
  heatmap: boolean;
  speed: number;
  experimentId: string | null;
  /** Ticks the current race has advanced, or null when no race exists. */
  ticks: number | null;
  status: RaceStatus;
  replayStep: number | null;
}

const BRUSHES: Brush[] = ["wall", "mud", "water", "erase", "start", "end"];
const HEURISTIC_NAMES: HeuristicName[] = ["standard", "euclidean", "zero", "overestimate"];
const STATUSES: RaceStatus[] = ["idle", "running", "paused", "done"];

export function toSession(s: Omit<Session, "grid"> & { grid: Grid }): Session {
  return { ...s, grid: { ...s.grid, cells: Array.from(s.grid.cells) } };
}

export function fromGrid(g: Session["grid"]): Grid {
  return { ...g, cells: Uint8Array.from(g.cells) };
}

export function saveSession(session: Session): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    /* storage blocked or full: the page just won't be restored */
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Read and validate the saved session. Anything unexpected returns null. */
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    // Sessions saved before these settings existed get sensible defaults.
    if (s.heuristic === undefined) s.heuristic = "standard";
    if (s.heatmap === undefined) s.heatmap = false;
    const g = s.grid;
    const size = g.width * g.height;
    const inRange = (i: number) => Number.isInteger(i) && i >= 0 && i < size;
    const valid =
      Number.isInteger(g.width) &&
      Number.isInteger(g.height) &&
      g.width > 0 &&
      g.height > 0 &&
      g.cells.length === size &&
      g.cells.every((c) => c >= 0 && c <= 3) &&
      inRange(g.start) &&
      inRange(g.end) &&
      BRUSHES.includes(s.brush) &&
      Array.isArray(s.racers) &&
      s.racers.length > 0 &&
      s.racers.every((n) => n in ALGORITHMS) &&
      typeof s.diagonal === "boolean" &&
      HEURISTIC_NAMES.includes(s.heuristic) &&
      typeof s.heatmap === "boolean" &&
      Number.isInteger(s.speed) &&
      s.speed >= 1 &&
      s.speed <= 10 &&
      STATUSES.includes(s.status) &&
      (s.ticks === null || (Number.isInteger(s.ticks) && s.ticks >= 0));
    return valid ? s : null;
  } catch {
    return null;
  }
}
