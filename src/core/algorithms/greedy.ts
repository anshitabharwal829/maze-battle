import { Grid, SearchGenerator, SearchOptions } from "../types";
import { bestFirst } from "./bestFirst";

/** Greedy best-first: chases the exit and ignores cost so far. Fast, not always shortest. */
export function greedy(grid: Grid, options?: SearchOptions): SearchGenerator {
  return bestFirst(grid, "greedy", options);
}