import { Grid, Terrain } from "../types";
import { createGrid, toIndex } from "../grid";

/**
 * A grid that is all wall, ready to be carved. Start and exit sit on odd
 * coordinates so the carved passages can reach them.
 */
export function createWallGrid(width: number, height: number): Grid {
  const grid = createGrid(width, height);
  grid.cells.fill(Terrain.Wall);
  const lastX = width % 2 === 0 ? width - 3 : width - 2;
  const lastY = height % 2 === 0 ? height - 3 : height - 2;
  grid.start = toIndex(grid, 1, 1);
  grid.end = toIndex(grid, lastX, lastY);
  grid.cells[grid.start] = Terrain.Open;
  grid.cells[grid.end] = Terrain.Open;
  return grid;
}

/**
 * Recursive backtracker ("random depth-first walk"). Carves the grid in place and
 * yields once per newly opened cell, so the carving can be animated.
 */
export function* carveMaze(grid: Grid, rand: () => number): Generator<number, void, void> {
  const { width, height } = grid;
  const stack: Array<[number, number]> = [[1, 1]];
  // Track visited lattice cells separately: the exit is pre-opened but still needs a way in.
  const seen = new Uint8Array(width * height);
  seen[toIndex(grid, 1, 1)] = 1;
  grid.cells[toIndex(grid, 1, 1)] = Terrain.Open;
  yield toIndex(grid, 1, 1);

  const dirs: Array<[number, number]> = [
    [0, -2],
    [2, 0],
    [0, 2],
    [-2, 0],
  ];
  while (stack.length > 0) {
    const [x, y] = stack[stack.length - 1];
    const options = dirs.filter(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      return (
        nx > 0 && ny > 0 && nx < width - 1 && ny < height - 1 &&
        !seen[toIndex(grid, nx, ny)]
      );
    });
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const [dx, dy] = options[Math.floor(rand() * options.length)];
    const between = toIndex(grid, x + dx / 2, y + dy / 2);
    const next = toIndex(grid, x + dx, y + dy);
    seen[next] = 1;
    grid.cells[between] = Terrain.Open;
    yield between;
    grid.cells[next] = Terrain.Open;
    yield next;
    stack.push([x + dx, y + dy]);
  }
}
