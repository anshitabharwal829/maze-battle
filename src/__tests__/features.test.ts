import { describe, expect, test } from "vitest";
import { solve } from "@/engine/runner";
import { Race } from "@/engine/race";
import { astarTrap, mulberry32, muddyCrossing, openField } from "@/core/generators";
import { carveMaze, createWallGrid } from "@/core/generators/recursiveBacktracker";
import { setTerrain, toIndex } from "@/core/grid";
import { Terrain } from "@/core/types";
import { CHALLENGES } from "@/lib/challenges";
import { judgePrediction } from "@/lib/predict";
import { summarize } from "@/lib/explain";

describe("maze generator", () => {
  test("carves a solvable maze and animates one cell at a time", () => {
    for (const seed of [1, 2, 3]) {
      const g = createWallGrid(22, 14);
      let steps = 0;
      for (const _ of carveMaze(g, mulberry32(seed))) steps++;
      expect(steps).toBeGreaterThan(100);
      expect(solve("bfs", g).found).toBe(true);
    }
  });
});

describe("heuristic lab", () => {
  test("a zero guess makes A* explore exactly like Dijkstra", () => {
    const a = solve("astar", openField(), { heuristic: "zero" });
    const d = solve("dijkstra", openField());
    expect(a.explored).toBe(d.explored);
    expect(a.cost).toBeCloseTo(d.cost);
  });

  test("a straight-line guess is safe but explores more than Manhattan", () => {
    const std = solve("astar", openField());
    const euc = solve("astar", openField(), { heuristic: "euclidean" });
    expect(euc.cost).toBeCloseTo(std.cost);
    expect(euc.explored).toBeGreaterThan(std.explored);
  });

  test("an overestimating guess can lose optimality", () => {
    const opts = { diagonal: true } as const;
    const best = solve("dijkstra", astarTrap(), opts).cost;
    const over = solve("astar", astarTrap(), { ...opts, heuristic: "overestimate" }).cost;
    expect(over).toBeGreaterThan(best + 0.5);
  });
});

describe("A* trap", () => {
  test("A* has to explore most of the field", () => {
    const r = solve("astar", astarTrap());
    expect(r.found).toBe(true);
    expect(r.explored).toBeGreaterThan(200);
  });
});

describe("challenges", () => {
  const by = (id: string) => CHALLENGES.find((c) => c.id === id)!;

  test("every challenge starts unsolved", () => {
    for (const c of CHALLENGES) expect(c.evaluate(openField()).passed).toBe(false);
  });

  test("each one can be solved", () => {
    expect(by("costs").evaluate(muddyCrossing()).passed).toBe(true);
    expect(by("fool-greedy").evaluate(muddyCrossing()).passed).toBe(true);
    expect(by("trap").evaluate(astarTrap()).passed).toBe(true);

    const g = openField();
    for (let y = 0; y < g.height - 1; y++) setTerrain(g, toIndex(g, 17, y), Terrain.Wall); // gap at the bottom
    expect(by("dfs-beats-astar").evaluate(g).passed).toBe(true);

    // A one-cell-wide corridor makes BFS explore very little.
    const c = openField();
    const [sx, sy] = [c.start % c.width, Math.floor(c.start / c.width)];
    const [ex, ey] = [c.end % c.width, Math.floor(c.end / c.width)];
    const open = new Set<number>();
    for (let x = sx; x <= ex; x++) open.add(toIndex(c, x, sy));
    for (let y = sy; y <= ey; y++) open.add(toIndex(c, ex, y));
    for (let i = 0; i < c.cells.length; i++) if (!open.has(i)) setTerrain(c, i, Terrain.Wall);
    expect(by("funnel").evaluate(c).passed).toBe(true);
  });
});

describe("predictions and summary", () => {
  test("judges a prediction and explains it", () => {
    const race = new Race(openField(), ["bfs", "astar"]);
    while (!race.isDone) race.tick(1);
    const right = judgePrediction(race.runners, "astar")!;
    const wrong = judgePrediction(race.runners, "bfs")!;
    expect(right.correct).toBe(true);
    expect(wrong.correct).toBe(false);
    expect(wrong.text).toMatch(/A\* won because/);
  });

  test("summary mentions an overestimating guess", () => {
    const race = new Race(openField(), ["astar", "dijkstra"], { heuristic: "overestimate" });
    while (!race.isDone) race.tick(1);
    expect(summarize(race.runners, "overestimate").join(" ")).toMatch(/inflated/);
  });
});
