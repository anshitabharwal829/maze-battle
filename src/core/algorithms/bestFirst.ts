import { Grid, SearchGenerator, SearchOptions } from "../types";
import { moveCost, neighbors } from "../grid";
import { heuristicFor } from "../heuristics";
import { PriorityQueue } from "../data/priorityQueue";
import { foundResult, notFoundResult } from "./shared";

export type BestFirstMode = "dijkstra" | "astar" | "greedy";

interface Entry {
  cell: number;
  priority: number;
  h: number;
}

/**
 * One loop, three algorithms. They only differ in how they rank the frontier:
 *   dijkstra: g          (cost so far)
 *   astar:    g + h      (cost so far + guess to the exit)
 *   greedy:   h          (guess only; fast, but not always optimal)
 */
export function* bestFirst(
  grid: Grid,
  mode: BestFirstMode,
  { diagonal = false, heuristic: heuristicName = "standard" }: SearchOptions = {},
): SearchGenerator {
  const n = grid.width * grid.height;
  const heuristic = heuristicFor(diagonal, heuristicName);
  const g = new Float64Array(n).fill(Infinity);
  const parent = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);

  const rank = (cell: number): Entry => {
    const h = mode === "dijkstra" ? 0 : heuristic(grid, cell, grid.end);
    const priority = mode === "greedy" ? h : g[cell] + h;
    return { cell, priority, h };
  };

  // Ties go to the cell that looks closer to the exit.
  const queue = new PriorityQueue<Entry>((a, b) => a.priority - b.priority || a.h - b.h);
  g[grid.start] = 0;
  queue.push(rank(grid.start));

  let explored = 0;
  while (!queue.isEmpty()) {
    const { cell } = queue.pop() as Entry;
    if (closed[cell]) continue; // stale duplicate entry
    closed[cell] = 1;
    explored++;
    yield { cell };
    if (cell === grid.end) return foundResult(grid, parent, explored);

    for (const nb of neighbors(grid, cell, diagonal)) {
      if (closed[nb]) continue;
      const candidate = g[cell] + moveCost(grid, cell, nb);
      const better = mode === "greedy" ? g[nb] === Infinity : candidate < g[nb];
      if (better) {
        g[nb] = candidate;
        parent[nb] = cell;
        queue.push(rank(nb));
      }
    }
  }
  return notFoundResult(explored);
}