import { describe, expect, test } from "vitest";
import { astar, dijkstra } from "@/core/algorithms";
import { openField, muddyCrossing } from "@/core/generators/presets";

function finish(gen: ReturnType<typeof astar>) {
  let r = gen.next();
  while (!r.done) r = gen.next();
  return r.value;
}

describe("astar", () => {
  test("explores fewer cells than dijkstra on an open field", () => {
    expect(finish(astar(openField())).explored).toBeLessThan(finish(dijkstra(openField())).explored);
  });

  test("is optimal on terrain with mud", () => {
    const g = muddyCrossing();
    expect(finish(astar(g)).cost).toBeCloseTo(finish(dijkstra(g)).cost);
  });

  test("works with diagonal movement", () => {
    const r = finish(astar(openField(), { diagonal: true }));
    expect(r.found).toBe(true);
  });
});
