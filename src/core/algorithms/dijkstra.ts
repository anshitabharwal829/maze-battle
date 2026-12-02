import { Grid, SearchGenerator, SearchOptions } from "../types";
import { bestFirst } from "./bestFirst";

/** Always expands the cheapest cell so far. Optimal, explores in all directions. */
export function dijkstra(grid: Grid, options?: SearchOptions): SearchGenerator {
  return bestFirst(grid, "dijkstra", options);
}