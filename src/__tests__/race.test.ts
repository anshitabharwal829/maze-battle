import { describe, expect, test } from "vitest";
import { Race } from "@/engine/race";
import { openField, sampleMaze } from "@/core/generators/presets";
import { DEFAULT_RACERS } from "@/core/algorithms";

function runAll(race: Race) {
  let guard = 0;
  while (!race.isDone && guard++ < 10_000) race.tick(1);
}

describe("Race", () => {
  test("every racer finishes and gets a unique finish position", () => {
    const race = new Race(sampleMaze(), DEFAULT_RACERS);
    runAll(race);
    expect(race.isDone).toBe(true);
    const orders = race.runners.map((r) => r.finishOrder).sort();
    expect(orders).toEqual([1, 2, 3, 4]);
  });

  test("A* crosses the line before BFS on an open field", () => {
    const race = new Race(openField(), ["bfs", "astar"]);
    runAll(race);
    const byName = Object.fromEntries(race.runners.map((r) => [r.name, r.finishOrder]));
    expect(byName.astar).toBeLessThan(byName.bfs);
  });

  test("podium is sorted by finish order", () => {
    const race = new Race(sampleMaze(), DEFAULT_RACERS);
    runAll(race);
    const orders = race.podium.map((r) => r.finishOrder);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  test("visited cells match the explored count", () => {
    const race = new Race(sampleMaze(), ["astar"]);
    runAll(race);
    const runner = race.runners[0];
    const visitedCount = runner.visited.reduce((a, b) => a + b, 0);
    expect(visitedCount).toBe(runner.explored);
  });
});