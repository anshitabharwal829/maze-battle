import { Grid, SearchGenerator, SearchOptions } from "../types";
import { neighbors } from "../grid";
import { foundResult, notFoundResult } from "./shared";

/** Depth-first search. Finds a path quickly, but rarely the shortest one. */
export function* dfs(grid: Grid, { diagonal = false }: SearchOptions = {}): SearchGenerator {
  const n = grid.width * grid.height;
  const parent = new Int32Array(n).fill(-1);
  const visited = new Uint8Array(n);
  const stack: Array<[cell: number, from: number]> = [[grid.start, -1]];

  let explored = 0;
  while (stack.length > 0) {
    const [cur, from] = stack.pop() as [number, number];
    if (visited[cur]) continue;
    visited[cur] = 1;
    parent[cur] = from;
    explored++;
    yield { cell: cur };
    if (cur === grid.end) return foundResult(grid, parent, explored);

    for (const nb of neighbors(grid, cur, diagonal)) {
      if (!visited[nb]) stack.push([nb, cur]);
    }
  }
  return notFoundResult(explored);
}