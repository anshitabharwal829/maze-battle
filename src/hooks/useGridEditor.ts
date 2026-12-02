"use client";

import { useMemo } from "react";
import { Grid, Terrain } from "@/core/types";
import { isWall, setTerrain } from "@/core/grid";

export type Brush = "wall" | "mud" | "water" | "erase" | "start" | "end";

export interface EditorHandlers {
  onDown: (cell: number) => void;
  onDrag: (cell: number) => void;
}

const BRUSH_TERRAIN: Partial<Record<Brush, Terrain>> = {
  wall: Terrain.Wall,
  mud: Terrain.Mud,
  water: Terrain.Water,
  erase: Terrain.Open,
};

/**
 * Turns pointer events on a cell into grid edits.
 * `onEdit` is called only when something actually changed.
 */
export function useGridEditor(grid: Grid, brush: Brush, onEdit: () => void): EditorHandlers {
  return useMemo(() => {
    const paint = (cell: number, isDown: boolean) => {
      const terrain = BRUSH_TERRAIN[brush];
      if (terrain !== undefined) {
        if (cell === grid.start || cell === grid.end) return;
        if (grid.cells[cell] === terrain) return;
        setTerrain(grid, cell, terrain);
        onEdit();
        return;
      }
      // Moving the start or the exit only happens on click, not while dragging.
      if (!isDown || isWall(grid, cell)) return;
      if (brush === "start" && cell !== grid.end && cell !== grid.start) {
        grid.start = cell;
        onEdit();
      } else if (brush === "end" && cell !== grid.start && cell !== grid.end) {
        grid.end = cell;
        onEdit();
      }
    };
    return {
      onDown: (cell: number) => paint(cell, true),
      onDrag: (cell: number) => paint(cell, false),
    };
  }, [grid, brush, onEdit]);
}