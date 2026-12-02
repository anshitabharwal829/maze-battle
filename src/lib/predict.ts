import { AlgorithmName } from "@/core/types";
import { ALGORITHM_LABELS } from "@/core/algorithms";
import type { Runner } from "@/engine/runner";

const WHY_FEWEST: Record<AlgorithmName, string> = {
  astar: "its guess of the distance to the exit steers it straight toward the goal, so it skips most of the field.",
  greedy: "it only follows its guess toward the exit, so it rarely looks anywhere else.",
  dfs: "it dives down one route instead of spreading out, so it can stumble on the exit after exploring very little (though its path is rarely short).",
  bfs: "it spreads out evenly, so it only wins when the exit is close or the others are held back by costly terrain.",
  dijkstra: "it spreads out evenly by cost, so it only wins when the exit is close or the others are held back.",
};

const WHY_MORE: Record<AlgorithmName, string> = {
  astar: "walls blocked the direct route, so its guess could not help much and it had to search around.",
  greedy: "its guess led it into a dead end before it could back out.",
  dfs: "it wandered down a long route before backing up.",
  bfs: "it explores in rings in every direction, including away from the exit.",
  dijkstra: "it explores in every direction by cost, including away from the exit.",
};

export interface PredictionOutcome {
  correct: boolean;
  fewest: number;
  winners: AlgorithmName[];
  predicted: AlgorithmName;
  predictedCells: number;
  text: string;
}

/** Compare the student's pick with who actually explored the fewest cells. */
export function judgePrediction(runners: Runner[], predicted: AlgorithmName): PredictionOutcome | null {
  const mine = runners.find((r) => r.name === predicted);
  if (!mine || runners.length === 0) return null;
  const fewest = Math.min(...runners.map((r) => r.explored));
  const winners = runners.filter((r) => r.explored === fewest).map((r) => r.name);
  const correct = winners.includes(predicted);
  const names = winners.map((n) => ALGORITHM_LABELS[n]).join(" and ");
  const lead = winners[0];

  const text = correct
    ? `Right! ${names} explored the fewest cells (${fewest})${winners.length > 1 ? ", tied" : ""}. Why: ${WHY_FEWEST[predicted]}`
    : `Not this time. ${names} explored the fewest cells (${fewest}); ${ALGORITHM_LABELS[predicted]} explored ${mine.explored}. ` +
      `${ALGORITHM_LABELS[lead]} won because ${WHY_FEWEST[lead]} ${ALGORITHM_LABELS[predicted]} explored more because ${WHY_MORE[predicted]}`;

  return { correct, fewest, winners, predicted, predictedCells: mine.explored, text };
}
