import { Grid, TERRAIN_COST, Terrain } from "./types";

export function createGrid(
  width: number,
  height: number,
  start: number = 1 * width + 1,
  end: number = (height - 2) * width + (width - 2),
): Grid {
  return { width, height, cells: new Uint8Array(width * height), start, end };
}

export const toIndex = (grid: Grid, x: number, y: number) => y * grid.width + x;
export const xOf = (grid: Grid, i: number) => i % grid.width;
export const yOf = (grid: Grid, i: number) => Math.floor(i / grid.width);

export const isWall = (grid: Grid, i: number) => grid.cells[i] === Terrain.Wall;

export function setTerrain(grid: Grid, i: number, terrain: Terrain): void {
  if (i === grid.start || i === grid.end) return; // never paint over start or exit
  grid.cells[i] = terrain;
}

export function cloneGrid(grid: Grid): Grid {
  return { ...grid, cells: new Uint8Array(grid.cells) };
}

const ORTHOGONAL: ReadonlyArray<readonly [number, number]> = [
  [0, -1], // up
  [1, 0], // right
  [0, 1], // down
  [-1, 0], // left
];
const DIAGONAL: ReadonlyArray<readonly [number, number]> = [
  [1, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
];

/**
 * Walkable neighbours of a cell. Diagonal moves are not allowed to cut
 * the corner of a wall (both side cells must be open).
 */
export function neighbors(grid: Grid, i: number, diagonal = false): number[] {
  const x = xOf(grid, i);
  const y = yOf(grid, i);
  const out: number[] = [];
  const inBounds = (nx: number, ny: number) =>
    nx >= 0 && ny >= 0 && nx < grid.width && ny < grid.height;

  for (const [dx, dy] of ORTHOGONAL) {
    const nx = x + dx;
    const ny = y + dy;
    if (inBounds(nx, ny) && !isWall(grid, toIndex(grid, nx, ny))) {
      out.push(toIndex(grid, nx, ny));
    }
  }
  if (diagonal) {
    for (const [dx, dy] of DIAGONAL) {
      const nx = x + dx;
      const ny = y + dy;
      if (!inBounds(nx, ny)) continue;
      if (isWall(grid, toIndex(grid, nx, ny))) continue;
      if (isWall(grid, toIndex(grid, nx, y))) continue;
      if (isWall(grid, toIndex(grid, x, ny))) continue;
      out.push(toIndex(grid, nx, ny));
    }
  }
  return out;
}

/** Cost of moving from one cell to an adjacent one. */
export function moveCost(grid: Grid, from: number, to: number): number {
  const base = TERRAIN_COST[grid.cells[to]];
  const diagonalMove = xOf(grid, from) !== xOf(grid, to) && yOf(grid, from) !== yOf(grid, to);
  return diagonalMove ? base * Math.SQRT2 : base;
}

export function pathCost(grid: Grid, path: number[]): number {
  let total = 0;
  for (let k = 1; k < path.length; k++) total += moveCost(grid, path[k - 1], path[k]);
  return total;
}