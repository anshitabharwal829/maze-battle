import { Grid, Terrain } from "../types";
import { createGrid, setTerrain, toIndex } from "../grid";

export const DEFAULT_WIDTH = 22;
export const DEFAULT_HEIGHT = 14;

/** Empty field. A* shines here. */
export function openField(width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT): Grid {
  return createGrid(width, height);
}

/** The same maze used in the first demo: three walls with gaps, plus a few blocks. */
export function sampleMaze(): Grid {
  const grid = createGrid(DEFAULT_WIDTH, DEFAULT_HEIGHT);
  const walls: Array<[column: number, gapRow: number]> = [
    [5, 10],
    [10, 3],
    [15, 10],
  ];
  for (const [x, gap] of walls) {
    for (let y = 0; y < grid.height; y++) {
      if (y !== gap) setTerrain(grid, toIndex(grid, x, y), Terrain.Wall);
    }
  }
  const blocks: Array<[row: number, column: number]> = [
    [4, 7], [9, 8], [9, 9], [12, 12], [4, 16], [5, 16], [8, 17], [11, 17],
  ];
  for (const [y, x] of blocks) setTerrain(grid, toIndex(grid, x, y), Terrain.Wall);
  return grid;
}

/** Small seeded random generator so "random" mazes are repeatable in tests. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomWalls(density = 0.28, seed = Date.now()): Grid {
  const grid = createGrid(DEFAULT_WIDTH, DEFAULT_HEIGHT);
  const rand = mulberry32(seed);
  for (let i = 0; i < grid.cells.length; i++) {
    if (rand() < density) setTerrain(grid, i, Terrain.Wall);
  }
  return grid;
}

/** Open field with a mud band across the middle, with one open gap. Shows why costs matter. */
export function muddyCrossing(): Grid {
  const grid = createGrid(DEFAULT_WIDTH, DEFAULT_HEIGHT);
  const midX = Math.floor(grid.width / 2);
  for (let y = 0; y < grid.height; y++) {
    for (const x of [midX - 1, midX]) {
      if (y !== grid.height - 2) setTerrain(grid, toIndex(grid, x, y), Terrain.Mud);
    }
  }
  return grid;
}

/**
 * A* trap: the exit sits behind a long wall whose only gap is far away. The guess
 * pulls A* toward the wall, so it explores almost the whole left side first.
 */
export function astarTrap(): Grid {
  const grid = createGrid(DEFAULT_WIDTH, DEFAULT_HEIGHT);
  const wallX = grid.width - 5;
  for (let y = 1; y < grid.height; y++) setTerrain(grid, toIndex(grid, wallX, y), Terrain.Wall);
  return grid;
}
