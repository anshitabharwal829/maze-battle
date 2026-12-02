import { AlgorithmName, Grid, SearchGenerator, SearchOptions, SearchResult } from "@/core/types";
import { ALGORITHMS } from "@/core/algorithms";
import { neighbors } from "@/core/grid";

/** Runs one algorithm one step at a time, remembering what it has visited. */
export class Runner {
  readonly visited: Uint8Array;
  explored = 0;
  done = false;
  result: SearchResult | null = null;
  /** 1 = finished first, 2 = second, and so on. 0 = still running. */
  finishOrder = 0;
  /** Cell the algorithm expanded most recently, or -1 before the first step. */
  lastCell = -1;
  /** Every expanded cell, in the order it was expanded. */
  readonly visitOrder: number[] = [];
  private readonly frontierSet = new Set<number>();
  private readonly diagonal: boolean;
  private readonly generator: SearchGenerator;

  constructor(
    readonly name: AlgorithmName,
    readonly grid: Grid,
    options?: SearchOptions,
  ) {
    this.visited = new Uint8Array(grid.width * grid.height);
    this.diagonal = options?.diagonal ?? false;
    this.generator = ALGORITHMS[name](grid, options);
  }

  /** Advance one step. Returns false once the algorithm has finished. */
  step(): boolean {
    if (this.done) return false;
    const next = this.generator.next();
    if (next.done) {
      this.done = true;
      this.result = next.value;
      return false;
    }
    const cell = next.value.cell;
    this.visited[cell] = 1;
    this.explored++;
    this.lastCell = cell;
    this.visitOrder.push(cell);
    // Every algorithm queues all unseen neighbours of an expanded cell, so the
    // frontier is exactly: discovered, walkable, not yet expanded.
    this.frontierSet.delete(cell);
    for (const nb of neighbors(this.grid, cell, this.diagonal)) {
      if (!this.visited[nb]) this.frontierSet.add(nb);
    }
    return true;
  }

  /** Cells discovered but not yet expanded. */
  get frontier(): ReadonlySet<number> {
    return this.frontierSet;
  }
}

/** Run an algorithm to the end in one go, with no animation. */
export function solve(name: AlgorithmName, grid: Grid, options?: SearchOptions): SearchResult {
  const runner = new Runner(name, grid, options);
  while (runner.step()) {
    /* keep stepping */
  }
  return runner.result as SearchResult;
}

/** Rebuild what a run looked like after `steps` expansions (used by the replay slider). */
export function snapshotAt(
  grid: Grid,
  visitOrder: readonly number[],
  steps: number,
  diagonal = false,
): { visited: Uint8Array; frontier: Uint8Array } {
  const visited = new Uint8Array(grid.width * grid.height);
  const frontier = new Uint8Array(grid.width * grid.height);
  const count = Math.min(steps, visitOrder.length);
  for (let k = 0; k < count; k++) {
    const cell = visitOrder[k];
    visited[cell] = 1;
    frontier[cell] = 0;
    for (const nb of neighbors(grid, cell, diagonal)) {
      if (!visited[nb]) frontier[nb] = 1;
    }
  }
  return { visited, frontier };
}
