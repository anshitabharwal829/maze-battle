"use client";

import { AlgorithmName, HeuristicName } from "@/core/types";

export interface Experiment {
  id: string;
  title: string;
  blurb: string;
  preset: "sample" | "open" | "muddy" | "trap";
  diagonal?: boolean;
  heuristic?: HeuristicName;
  racers: AlgorithmName[];
  /** What the student should look for once the race has run. */
  lookFor: string;
}

export const EXPERIMENTS: Experiment[] = [
  {
    id: "cost",
    title: "Why cost matters",
    blurb: "Muddy crossing: BFS vs Dijkstra",
    preset: "muddy",
    racers: ["bfs", "dijkstra"],
    lookFor:
      "Both take the same number of steps, but compare the path cost in the results. BFS only counts steps, so it walks through mud. Dijkstra routes around it and pays less.",
  },
  {
    id: "guess",
    title: "The power of a guess",
    blurb: "Open field: BFS vs A*",
    preset: "open",
    racers: ["bfs", "astar"],
    lookFor:
      "Watch the purple explored cells. BFS floods the whole field while A* heads almost straight to the exit. Same path cost, far less work.",
  },
  {
    id: "fast",
    title: "Fast is not short",
    blurb: "Sample maze: DFS vs BFS",
    preset: "sample",
    racers: ["dfs", "bfs"],
    lookFor:
      "DFS may finish first because it explores fewer cells. But look at its path: it is much longer than BFS's. Finishing first is not the same as finding the best path.",
  },
  {
    id: "fooled",
    title: "Greedy can be fooled",
    blurb: "Muddy crossing: Greedy vs A*",
    preset: "muddy",
    racers: ["greedy", "astar"],
    lookFor:
      "Both race straight for the exit and explore very few cells. But Greedy ignores the cost of mud, so its path costs more. A* counts cost and the guess.",
  },
  {
    id: "no-guess",
    title: "A* with no guess",
    blurb: "Open field: A* vs Dijkstra, guess = zero",
    preset: "open",
    racers: ["astar", "dijkstra"],
    heuristic: "zero",
    lookFor:
      "Without a guess, A* has nothing to steer by. Both racers flood the field the same way. The guess is what makes A* special.",
  },
  {
    id: "lying-guess",
    title: "When the guess lies",
    blurb: "A* trap, diagonal: overestimating A* vs Dijkstra",
    preset: "trap",
    diagonal: true,
    heuristic: "overestimate",
    racers: ["astar", "dijkstra"],
    lookFor:
      "A* explores far less than Dijkstra, but compare the path costs: A* now pays more. An overestimating guess makes A* fast but no longer optimal.",
  },
];

interface Props {
  activeId: string | null;
  onRun: (experiment: Experiment) => void;
}

export function Experiments({ activeId, onRun }: Props) {
  return (
    <div className="row" style={{ flexDirection: "column" }} role="group" aria-label="Experiments">
      {EXPERIMENTS.map((e) => (
        <button
          key={e.id}
          className="experiment"
          aria-pressed={activeId === e.id}
          onClick={() => onRun(e)}
        >
          <strong>{e.title}</strong>
          <span>{e.blurb}</span>
        </button>
      ))}
    </div>
  );
}