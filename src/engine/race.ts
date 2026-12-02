import { AlgorithmName, Grid, SearchOptions } from "@/core/types";
import { Runner } from "./runner";

/** Runs several algorithms side by side, one step each per tick. */
export class Race {
  readonly runners: Runner[];
  private finishedCount = 0;

  constructor(grid: Grid, names: AlgorithmName[], options?: SearchOptions) {
    this.runners = names.map((name) => new Runner(name, grid, options));
  }

  get isDone(): boolean {
    return this.runners.every((r) => r.done);
  }

  /** Advance every unfinished runner by `steps` steps. */
  tick(steps = 1): void {
    for (let s = 0; s < steps; s++) {
      for (const runner of this.runners) {
        if (runner.done) continue;
        runner.step();
        if (runner.done) runner.finishOrder = ++this.finishedCount;
      }
    }
  }

  /** Finished runners in the order they crossed the line. */
  get podium(): Runner[] {
    return this.runners
      .filter((r) => r.done)
      .sort((a, b) => a.finishOrder - b.finishOrder);
  }

  /** Cheapest path cost among runners that found one. */
  get bestCost(): number {
    return Math.min(
      Infinity,
      ...this.runners.filter((r) => r.result?.found).map((r) => (r.result as { cost: number }).cost),
    );
  }
}