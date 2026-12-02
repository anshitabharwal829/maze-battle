import { describe, expect, test } from "vitest";
import { createGrid, isWall, neighbors, setTerrain, toIndex } from "@/core/grid";
import { AlgorithmName, Grid, SearchResult, Terrain } from "@/core/types";
import { muddyCrossing, openField, randomWalls, sampleMaze } from "@/core/generators/presets";
import { solve } from "@/engine/runner";

const ALL: AlgorithmName[] = ["bfs", "dfs", "dijkstra", "astar", "greedy"];

/** A path is valid if it runs start to exit, one legal step at a time, never through a wall. */
function expectValidPath(grid: Grid, result: SearchResult, diagonal = false) {
  expect(result.found).toBe(true);
  expect(result.path[0]).toBe(grid.start);
  expect(result.path[result.path.length - 1]).toBe(grid.end);
  for (let k = 0; k < result.path.length; k++) {
    expect(isWall(grid, result.path[k])).toBe(false);
    if (k > 0) {
      expect(neighbors(grid, result.path[k - 1], diagonal)).toContain(result.path[k]);
    }
  }
}

describe("every algorithm finds a valid path", () => {
  for (const name of ALL) {
    test(`${name} on the sample maze`, () => {
      const grid = sampleMaze();
      expectValidPath(grid, solve(name, grid));
    });
    test(`${name} on an open field`, () => {
      const grid = openField();
      expectValidPath(grid, solve(name, grid));
    });
  }
});

describe("optimal algorithms agree", () => {
  test("BFS, Dijkstra and A* all find the 44-step route in the sample maze", () => {
    const grid = sampleMaze();
    for (const name of ["bfs", "dijkstra", "astar"] as const) {
      const r = solve(name, grid);
      expect(r.path.length - 1).toBe(44);
    }
  });

  test("same cost on 20 seeded random mazes (when a route exists)", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const grid = randomWalls(0.25, seed);
      const d = solve("dijkstra", grid);
      const a = solve("astar", grid);
      expect(a.found).toBe(d.found);
      if (d.found) expect(a.cost).toBeCloseTo(d.cost);
    }
  });

  test("DFS finds a path but a longer one than BFS on the sample maze", () => {
    const grid = sampleMaze();
    expect(solve("dfs", grid).cost).toBeGreaterThan(solve("bfs", grid).cost);
  });
});

describe("why A* wins", () => {
  test("A* explores fewer cells than Dijkstra on the sample maze", () => {
    const grid = sampleMaze();
    expect(solve("astar", grid).explored).toBeLessThan(solve("dijkstra", grid).explored);
  });

  test("on an open field A* explores a small fraction of what BFS does", () => {
    const grid = openField();
    expect(solve("astar", grid).explored * 3).toBeLessThan(solve("bfs", grid).explored);
  });

  test("BFS and Dijkstra explore the same number of cells when every step costs 1", () => {
    const grid = sampleMaze();
    expect(solve("bfs", grid).explored).toBe(solve("dijkstra", grid).explored);
  });
});

describe("weighted terrain", () => {
  /** 5x3 grid with mud across the direct route, and a free detour underneath. */
  function mudShortcut(): Grid {
    const g = createGrid(5, 3, toIndex(createGrid(5, 3), 0, 0), toIndex(createGrid(5, 3), 4, 0));
    for (const x of [1, 2, 3]) setTerrain(g, toIndex(g, x, 0), Terrain.Mud);
    return g;
  }

  test("Dijkstra and A* take the detour (cost 6), BFS walks through the mud (cost 16)", () => {
    const g = mudShortcut();
    expect(solve("dijkstra", g).cost).toBe(6);
    expect(solve("astar", g).cost).toBe(6);
    expect(solve("bfs", g).cost).toBe(16);
  });

  test("muddy crossing preset: Dijkstra and A* match, BFS costs more", () => {
    const g = muddyCrossing();
    const d = solve("dijkstra", g);
    const a = solve("astar", g);
    expect(a.cost).toBeCloseTo(d.cost);
    expect(solve("bfs", g).cost).toBeGreaterThan(d.cost);
  });
});

describe("diagonal movement", () => {
  test("A* with diagonals crosses an open 5x5 grid in 4 diagonal moves", () => {
    const g = createGrid(5, 5, 0, 24);
    const r = solve("astar", g, { diagonal: true });
    expect(r.path).toHaveLength(5);
    expect(r.cost).toBeCloseTo(4 * Math.SQRT2);
    expectValidPath(g, r, true);
  });
});

describe("no route", () => {
  test("every algorithm reports not found when the exit is walled off", () => {
    const g = createGrid(10, 8);
    for (let y = 0; y < g.height; y++) setTerrain(g, toIndex(g, 5, y), Terrain.Wall);
    for (const name of ALL) {
      const r = solve(name, g);
      expect(r.found).toBe(false);
      expect(r.path).toEqual([]);
      expect(r.cost).toBe(Infinity);
    }
  });
});
