import { describe, expect, test } from "vitest";
import { ALGORITHMS } from "@/core/algorithms";
import { sampleMaze } from "@/core/generators/presets";
import { neighbors, setTerrain } from "@/core/grid";
import { Terrain, AlgorithmName } from "@/core/types";

function run(name: AlgorithmName, grid = sampleMaze()) {
  const gen = ALGORITHMS[name](grid);
  let r = gen.next();
  while (!r.done) r = gen.next();
  return r.value;
}

describe("algorithms", () => {
  test.each(Object.keys(ALGORITHMS) as AlgorithmName[])("%s finds a path", (name) => {
    const r = run(name);
    expect(r.found).toBe(true);
    expect(r.path.length).toBeGreaterThan(1);
  });

  test("dijkstra and A* agree on cost", () => {
    expect(run("astar").cost).toBeCloseTo(run("dijkstra").cost);
  });

  test("reports not found when the exit is walled off", () => {
    const g = sampleMaze();
    for (const nb of neighbors(g, g.end)) setTerrain(g, nb, Terrain.Wall);
    for (const name of Object.keys(ALGORITHMS) as AlgorithmName[]) {
      expect(run(name, g).found).toBe(false);
    }
  });
});
