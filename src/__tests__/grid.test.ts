import { describe, expect, test } from "vitest";
import { createGrid, moveCost, neighbors, setTerrain, toIndex } from "@/core/grid";
import { Terrain } from "@/core/types";

describe("grid", () => {
  test("corner cell has 2 orthogonal neighbours, middle cell has 4", () => {
    const g = createGrid(5, 5);
    expect(neighbors(g, toIndex(g, 0, 0))).toHaveLength(2);
    expect(neighbors(g, toIndex(g, 2, 2))).toHaveLength(4);
  });

  test("walls are never returned as neighbours", () => {
    const g = createGrid(5, 5);
    setTerrain(g, toIndex(g, 3, 2), Terrain.Wall);
    expect(neighbors(g, toIndex(g, 2, 2))).not.toContain(toIndex(g, 3, 2));
  });

  test("diagonal mode gives 8 neighbours in open space", () => {
    const g = createGrid(5, 5);
    expect(neighbors(g, toIndex(g, 2, 2), true)).toHaveLength(8);
  });

  test("diagonal moves cannot cut a wall corner", () => {
    const g = createGrid(5, 5);
    setTerrain(g, toIndex(g, 3, 2), Terrain.Wall); // wall to the right
    const n = neighbors(g, toIndex(g, 2, 2), true);
    expect(n).not.toContain(toIndex(g, 3, 1));
    expect(n).not.toContain(toIndex(g, 3, 3));
  });

  test("move cost follows terrain, and diagonals cost more", () => {
    const g = createGrid(5, 5);
    setTerrain(g, toIndex(g, 1, 0), Terrain.Mud);
    expect(moveCost(g, toIndex(g, 0, 0), toIndex(g, 1, 0))).toBe(5);
    expect(moveCost(g, toIndex(g, 0, 0), toIndex(g, 0, 1))).toBe(1);
    expect(moveCost(g, toIndex(g, 0, 0), toIndex(g, 1, 1))).toBeCloseTo(Math.SQRT2);
  });

  test("start and exit cannot be painted over", () => {
    const g = createGrid(5, 5);
    setTerrain(g, g.start, Terrain.Wall);
    setTerrain(g, g.end, Terrain.Wall);
    expect(g.cells[g.start]).toBe(Terrain.Open);
    expect(g.cells[g.end]).toBe(Terrain.Open);
  });
});