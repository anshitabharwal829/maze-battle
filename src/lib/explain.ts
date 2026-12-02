import { AlgorithmName, Grid, HeuristicName } from "@/core/types";
import { ALGORITHM_LABELS } from "@/core/algorithms";
import { xOf, yOf } from "@/core/grid";
import type { Runner } from "@/engine/runner";
import { formatCost } from "@/lib/format";

/** One plain-English sentence per algorithm, for beginners. */
export const ALGORITHM_INFO: Record<AlgorithmName, string> = {
  bfs: "Explores in rings, like ripples in a pond. Always finds the path with the fewest steps, but treats mud and water like open ground.",
  dfs: "Picks a direction and goes as deep as it can, then backs up. Often finds a path quickly, but rarely a short one.",
  dijkstra:
    "Always explores the cheapest cell it knows about. Finds the cheapest path, even through mud and water, but spreads out in every direction.",
  astar:
    "Like Dijkstra, but it also guesses how far each cell is from the exit, so it heads toward the goal. Finds the cheapest path and usually explores far less.",
  greedy:
    "Only follows its guess of the distance to the exit and ignores what the trip has cost so far. Very fast, but can be fooled into a costly path.",
};

/** "Checking the cell at row 5, column 8" and friends. Rows and columns start at 1. */
export function describeNow(
  grid: Grid,
  lastCell: number,
  frontierSize: number,
  explored: number,
  finished: { found: boolean; cost: number } | null,
  isIdle: boolean,
): string {
  if (isIdle) return "Ready. Press Race or Step to start.";
  if (finished) {
    return finished.found
      ? `Reached the exit after exploring ${explored} cells. Path cost ${formatCost(finished.cost)}.`
      : `No path exists. Explored ${explored} cells.`;
  }
  if (lastCell < 0) return "Starting…";
  const row = yOf(grid, lastCell) + 1;
  const col = xOf(grid, lastCell) + 1;
  const waiting = frontierSize === 1 ? "1 cell waiting" : `${frontierSize} cells waiting`;
  return `Checking the cell at row ${row}, column ${col}. ${waiting}.`;
}

const pct = (a: number, b: number) => Math.round((1 - a / b) * 100);

/** Plain-English "What happened" sentences for a finished race. */
export function summarize(runners: Runner[], heuristic: HeuristicName = "standard"): string[] {
  const label = (r: Runner) => ALGORITHM_LABELS[r.name];
  const by = (n: AlgorithmName) => runners.find((r) => r.name === n);
  const found = runners.filter((r) => r.result?.found);
  const out: string[] = [];

  if (found.length === 0) {
    return ["Nobody reached the exit. The walls block every route from the start."];
  }

  const first = [...runners].sort((a, b) => a.finishOrder - b.finishOrder)[0];
  out.push(`${label(first)} finished first, after exploring ${first.explored} cells.`);

  const best = Math.min(...found.map((r) => r.result!.cost));
  const optimal = found.filter((r) => Math.abs(r.result!.cost - best) < 1e-9);
  const worse = found.filter((r) => !optimal.includes(r));
  out.push(
    `The cheapest path costs ${formatCost(best)}, found by ${optimal.map(label).join(", ")}.`,
  );
  for (const r of worse) {
    const extra = r.result!.cost - best;
    out.push(
      `${label(r)} found a path, but it costs ${formatCost(r.result!.cost)} (${formatCost(extra)} more than the cheapest). ` +
        (r.name === "dfs"
          ? "It takes the first route it stumbles on, with no thought for length."
          : r.name === "greedy"
            ? "It chases the exit without counting what the trip costs."
            : r.name === "astar"
              ? "Its guess overestimated the distance, so it trusted a costly route. A* is only guaranteed to be cheapest when its guess never overestimates."
            : "It counts steps, not the cost of mud and water."),
    );
  }

  const astar = by("astar");
  for (const other of [by("bfs"), by("dijkstra")]) {
    if (!astar || !other || other.explored === 0) continue;
    const less = pct(astar.explored, other.explored);
    out.push(
      less > 0
        ? `A* explored ${less}% fewer cells than ${label(other)} because it uses a guess of the distance to the exit.`
        : `A* explored about as many cells as ${label(other)}. Walls between the start and exit make its guess less useful.`,
    );
  }

  const guessUsers = runners.some((r) => r.name === "astar" || r.name === "greedy");
  if (guessUsers && heuristic === "zero") {
    out.push("With a guess of zero, A* has nothing to steer by, so it explores just like Dijkstra.");
  } else if (guessUsers && heuristic === "euclidean") {
    out.push("Straight-line distance is a safe but loose guess. It is smaller than the real distance on a grid, so A* explores more cells than with Manhattan.");
  } else if (guessUsers && heuristic === "overestimate") {
    out.push("The guess was inflated 3 times. That makes A* faster but lets it trust a bad route, so it may stop finding the cheapest path.");
  }

  const unfinished = runners.filter((r) => !r.result?.found);
  if (unfinished.length > 0) {
    out.push(`${unfinished.map(label).join(", ")} could not find a path.`);
  }
  return out;
}
