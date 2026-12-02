import { Grid, SearchGenerator, SearchOptions } from "../types";
import { neighbors } from "../grid";
import { foundResult, notFoundResult } from "./shared";

/** Breadth-first search. Shortest in number of steps, ignores terrain cost. */
export function* bfs(grid: Grid, { diagonal = false }: SearchOptions = {}): SearchGenerator {
  const n = grid.width * grid.height;
  const parent = new Int32Array(n).fill(-1);
  const seen = new Uint8Array(n);
  const queue: number[] = [grid.start];
  seen[grid.start] = 1;

  let head = 0;
  let explored = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    explored++;
    yield { cell: cur };
    if (cur === grid.end) return foundResult(grid, parent, explored);

    for (const nb of neighbors(grid, cur, diagonal)) {
      if (!seen[nb]) {
        seen[nb] = 1;
        parent[nb] = cur;
        queue.push(nb);
      }
    }
  }
  return notFoundResult(explored);
}