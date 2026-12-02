import { describe, expect, test } from "vitest";
import { PriorityQueue } from "@/core/data/priorityQueue";

describe("PriorityQueue", () => {
  test("pops items smallest first", () => {
    const pq = new PriorityQueue<number>((a, b) => a - b);
    [5, 1, 9, 3, 7, 2, 8].forEach((n) => pq.push(n));
    const out: number[] = [];
    while (!pq.isEmpty()) out.push(pq.pop() as number);
    expect(out).toEqual([1, 2, 3, 5, 7, 8, 9]);
  });

  test("returns undefined when empty", () => {
    const pq = new PriorityQueue<number>((a, b) => a - b);
    expect(pq.pop()).toBeUndefined();
    expect(pq.peek()).toBeUndefined();
  });

  test("sorts a large random list correctly", () => {
    const pq = new PriorityQueue<number>((a, b) => a - b);
    const values = Array.from({ length: 500 }, (_, i) => (i * 7919) % 1000);
    values.forEach((v) => pq.push(v));
    const out: number[] = [];
    while (!pq.isEmpty()) out.push(pq.pop() as number);
    expect(out).toEqual([...values].sort((a, b) => a - b));
  });
});