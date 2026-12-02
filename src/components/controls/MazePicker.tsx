"use client";

import { Grid } from "@/core/types";
import { createGrid } from "@/core/grid";
import {
  DEFAULT_HEIGHT,
  DEFAULT_WIDTH,
  muddyCrossing,
  openField,
  randomWalls,
  sampleMaze,
} from "@/core/generators/presets";

const PRESETS: Array<{ label: string; make: () => Grid }> = [
  { label: "Sample maze", make: sampleMaze },
  { label: "Open field", make: () => openField() },
  { label: "Muddy crossing", make: muddyCrossing },
  { label: "Random walls", make: () => randomWalls() },
  { label: "Clear", make: () => createGrid(DEFAULT_WIDTH, DEFAULT_HEIGHT) },
];

export function MazePicker({ onLoad }: { onLoad: (grid: Grid) => void }) {
  return (
    <div className="group">
      <span className="group-label">Maze</span>
      {PRESETS.map((p) => (
        <button key={p.label} className="chip" onClick={() => onLoad(p.make())}>
          {p.label}
        </button>
      ))}
    </div>
  );
}