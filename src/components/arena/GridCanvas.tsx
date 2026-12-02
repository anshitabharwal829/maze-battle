"use client";

import { useEffect, useRef } from "react";
import { Grid } from "@/core/types";
import { xOf, yOf } from "@/core/grid";
import { COLORS, heatColor, terrainColor } from "@/lib/colors";
import type { EditorHandlers } from "@/hooks/useGridEditor";

const CELL = 20;

interface Props {
  grid: Grid;
  label: string;
  visited?: Uint8Array | null;
  /** 1 for each cell waiting to be explored. */
  frontier?: Uint8Array | null;
  path?: number[] | null;
  /** Per cell: 1-based order it was explored in, 0 if not. Draws a heatmap when set. */
  heat?: Int32Array | null;
  heatMax?: number;
  /** Extra round markers, e.g. the player and A* in Play mode. */
  markers?: Array<{ cell: number; color: string }>;
  handlers?: EditorHandlers;
}

export function GridCanvas({ grid, label, visited, frontier, path, heat, heatMax = 1, markers, handlers }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const painting = useRef(false);
  const lastCell = useRef(-1);

  // Redraw after every render. Drawing 300 cells is cheap.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const fill = (cell: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(xOf(grid, cell) * CELL + 1, yOf(grid, cell) * CELL + 1, CELL - 2, CELL - 2);
    };

    for (let i = 0; i < grid.cells.length; i++) {
      fill(i, terrainColor(grid.cells[i]));
      if (heat && heat[i] > 0) fill(i, heatColor(heat[i] / heatMax));
      else if (visited?.[i]) fill(i, COLORS.visited);
      else if (frontier?.[i]) fill(i, COLORS.frontier);
    }
    path?.forEach((cell) => fill(cell, COLORS.path));
    fill(grid.start, COLORS.start);
    fill(grid.end, COLORS.end);
    markers?.forEach(({ cell, color }) => {
      const cx = xOf(grid, cell) * CELL + CELL / 2;
      const cy = yOf(grid, cell) * CELL + CELL / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL / 2 - 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    });
  });

  const cellAt = (e: React.PointerEvent<HTMLCanvasElement>): number => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * grid.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * grid.height);
    if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) return -1;
    return y * grid.width + x;
  };

  return (
    <canvas
      ref={canvasRef}
      className="grid-canvas"
      width={grid.width * CELL}
      height={grid.height * CELL}
      role="img"
      aria-label={label}
      onPointerDown={(e) => {
        if (!handlers) return;
        const cell = cellAt(e);
        if (cell < 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        painting.current = true;
        lastCell.current = cell;
        handlers.onDown(cell);
      }}
      onPointerMove={(e) => {
        if (!handlers || !painting.current) return;
        const cell = cellAt(e);
        if (cell < 0 || cell === lastCell.current) return;
        lastCell.current = cell;
        handlers.onDrag(cell);
      }}
      onPointerUp={() => {
        painting.current = false;
        lastCell.current = -1;
      }}
      onPointerCancel={() => {
        painting.current = false;
        lastCell.current = -1;
      }}
    />
  );
}