import { Grid, SearchResult } from "../types";
import { pathCost } from "../grid";

/** Walk the parent links back from the exit to the start. */
export function reconstructPath(parent: Int32Array, start: number, end: number): number[] {
  const path: number[] = [];
  let cur = end;
  while (cur !== start) {
    path.push(cur);
    cur = parent[cur];
    if (cur === -1) return []; // broken chain, should not happen
  }
  path.push(start);
  return path.reverse();
}

export function foundResult(
  grid: Grid,
  parent: Int32Array,
  explored: number,
): SearchResult {
  const path = reconstructPath(parent, grid.start, grid.end);
  return { found: true, path, explored, cost: pathCost(grid, path) };
}

export function notFoundResult(explored: number): SearchResult {
  return { found: false, path: [], explored, cost: Infinity };
}