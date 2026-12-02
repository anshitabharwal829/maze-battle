import { describe, expect, test } from "vitest";
import { decodeGrid, encodeGrid } from "@/lib/share";
import { muddyCrossing, sampleMaze } from "@/core/generators/presets";

describe("share links", () => {
  test("a grid survives encode then decode", () => {
    for (const g of [sampleMaze(), muddyCrossing()]) {
      const back = decodeGrid(encodeGrid(g));
      expect(back).not.toBeNull();
      expect(back!.width).toBe(g.width);
      expect(back!.start).toBe(g.start);
      expect(back!.end).toBe(g.end);
      expect(Array.from(back!.cells)).toEqual(Array.from(g.cells));
    }
  });

  test("the code is URL safe and short", () => {
    const code = encodeGrid(sampleMaze());
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(code.length).toBeLessThan(200);
  });

  test("garbage is rejected, not thrown", () => {
    expect(decodeGrid("")).toBeNull();
    expect(decodeGrid("not a maze!!")).toBeNull();
    expect(decodeGrid("AAAA")).toBeNull();
  });
});
