export const Terrain = {
  Open: 0,
  Wall: 1,
  Mud: 2,
  Water: 3,
} as const;
export type Terrain = (typeof Terrain)[keyof typeof Terrain];

/** Cost of stepping onto each terrain type, indexed by Terrain value. */
export const TERRAIN_COST: readonly number[] = [1, Infinity, 5, 10];

export interface Grid {
  width: number;
  height: number;
  /** One Terrain value per cell, row-major: index = y * width + x */
  cells: Uint8Array;
  start: number;
  end: number;
}

/** Which "guess of the distance to the exit" A* and Greedy use. */
export type HeuristicName = "standard" | "euclidean" | "zero" | "overestimate";

export interface SearchOptions {
  /** Allow 8-direction movement. Default: false (4 directions). */
  diagonal?: boolean;
  /** Heuristic for A* and Greedy. Default: "standard". */
  heuristic?: HeuristicName;
}

export interface Step {
  /** The cell the algorithm just expanded (visited). */
  cell: number;
}

export interface SearchResult {
  found: boolean;
  /** Cell indices from start to end (inclusive). Empty if not found. */
  path: number[];
  /** How many cells the algorithm expanded. */
  explored: number;
  /** Total terrain cost of the path. Infinity if not found. */
  cost: number;
}

/** Yields one Step per expanded cell, and returns the final result. */
export type SearchGenerator = Generator<Step, SearchResult, void>;
export type Algorithm = (grid: Grid, options?: SearchOptions) => SearchGenerator;

export type AlgorithmName = "bfs" | "dfs" | "dijkstra" | "astar" | "greedy";