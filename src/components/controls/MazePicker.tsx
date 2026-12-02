"use client";

import { Grid } from "@/core/types";
import { createGrid } from "@/core/grid";
import {
  DEFAULT_HEIGHT,
  DEFAULT_WIDTH,
  astarTrap,
  muddyCrossing,
  openField,
  randomWalls,
  sampleMaze,
} from "@/core/generators/presets";

export const PRESETS: Array<{ id: string; label: string; make: () => Grid }> = [
  { id: "sample", label: "Sample maze", make: sampleMaze },
  { id: "open", label: "Open field", make: () => openField() },
  { id: "muddy", label: "Muddy crossing", make: muddyCrossing },
  { id: "trap", label: "A* trap", make: astarTrap },
  { id: "random", label: "Random walls", make: () => randomWalls() },
  { id: "clear", label: "Clear", make: () => createGrid(DEFAULT_WIDTH, DEFAULT_HEIGHT) },
];

export function MazePicker({ onLoad }: { onLoad: (grid: Grid) => void }) {
  return (
    <div className="row" role="group" aria-label="Maze presets">
      {PRESETS.map((p) => (
        <button key={p.id} className="chip" onClick={() => onLoad(p.make())}>
          {p.label}
        </button>
      ))}
    </div>
  );
}
