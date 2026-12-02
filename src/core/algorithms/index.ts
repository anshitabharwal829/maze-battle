import { Algorithm, AlgorithmName } from "../types";
import { bfs } from "./bfs";
import { dfs } from "./dfs";
import { dijkstra } from "./dijkstra";
import { astar } from "./astar";
import { greedy } from "./greedy";

export const ALGORITHMS: Record<AlgorithmName, Algorithm> = {
  bfs,
  dfs,
  dijkstra,
  astar,
  greedy,
};

export const ALGORITHM_LABELS: Record<AlgorithmName, string> = {
  bfs: "BFS",
  dfs: "DFS",
  dijkstra: "Dijkstra",
  astar: "A*",
  greedy: "Greedy",
};

export const DEFAULT_RACERS: AlgorithmName[] = ["bfs", "dfs", "dijkstra", "astar"];

export { bfs, dfs, dijkstra, astar, greedy };