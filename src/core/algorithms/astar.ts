import { Grid, SearchGenerator, SearchOptions } from "../types";
import { bestFirst } from "./bestFirst";

/** Dijkstra plus a guess toward the exit. Optimal, and usually explores far less. */
export function astar(grid: Grid, options?: SearchOptions): SearchGenerator {
  return bestFirst(grid, "astar", options);
}