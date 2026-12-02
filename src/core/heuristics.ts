import { Grid } from "./types";
import { xOf, yOf } from "./grid";

export type Heuristic = (grid: Grid, from: number, to: number) => number;

/** Exact for 4-direction movement when every step costs at least 1. */
export const manhattan: Heuristic = (grid, a, b) =>
  Math.abs(xOf(grid, a) - xOf(grid, b)) + Math.abs(yOf(grid, a) - yOf(grid, b));

/** Exact for 8-direction movement on open ground. */
export const octile: Heuristic = (grid, a, b) => {
  const dx = Math.abs(xOf(grid, a) - xOf(grid, b));
  const dy = Math.abs(yOf(grid, a) - yOf(grid, b));
  return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
};

/**
 * Both heuristics never overestimate, because the cheapest terrain costs 1.
 * That is what keeps A* optimal on weighted grids.
 */
export const heuristicFor = (diagonal: boolean): Heuristic => (diagonal ? octile : manhattan);