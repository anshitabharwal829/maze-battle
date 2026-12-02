import { AlgorithmName, Grid, SearchGenerator, SearchOptions, SearchResult } from "@/core/types";
import { ALGORITHMS } from "@/core/algorithms";

/** Runs one algorithm one step at a time, remembering what it has visited. */
export class Runner {
  readonly visited: Uint8Array;
  explored = 0;
  done = false;
  result: SearchResult | null = null;
  /** 1 = finished first, 2 = second, and so on. 0 = still running. */
  finishOrder = 0;
  private readonly generator: SearchGenerator;

  constructor(
    readonly name: AlgorithmName,
    readonly grid: Grid,
    options?: SearchOptions,
  ) {
    this.visited = new Uint8Array(grid.width * grid.height);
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
    this.visited[next.value.cell] = 1;
    this.explored++;
    return true;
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