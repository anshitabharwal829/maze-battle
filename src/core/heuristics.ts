import { Grid, HeuristicName } from "./types";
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

/** Straight-line distance. Never overestimates, but is looser than Manhattan. */
export const euclidean: Heuristic = (grid, a, b) =>
  Math.hypot(xOf(grid, a) - xOf(grid, b), yOf(grid, a) - yOf(grid, b));

/** Always 0: no guess at all, so A* behaves exactly like Dijkstra. */
export const zero: Heuristic = () => 0;

/**
 * Both standard heuristics never overestimate, because the cheapest terrain costs 1.
 * That is what keeps A* optimal on weighted grids.
 */
export const heuristicFor = (diagonal: boolean, name: HeuristicName = "standard"): Heuristic => {
  const standard = diagonal ? octile : manhattan;
  switch (name) {
    case "euclidean":
      return euclidean;
    case "zero":
      return zero;
    case "overestimate":
      // Deliberately wrong: 3x too big, so A* can trust a bad route.
      return (grid, a, b) => standard(grid, a, b) * 3;
    default:
      return standard;
  }
};
