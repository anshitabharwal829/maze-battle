"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Grid } from "@/core/types";
import { cloneGrid, isWall, moveCost, xOf, yOf } from "@/core/grid";
import { solve } from "@/engine/runner";
import { COLORS } from "@/lib/colors";
import { formatCost } from "@/lib/format";
import { GridCanvas } from "./GridCanvas";

const GHOST_MS = 220;

const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
};

/** You against A*. Walk to the exit with the arrow keys while A* walks its best path. */
export function PlayMode({ grid }: { grid: Grid }) {
  const optimal = useMemo(() => solve("astar", cloneGrid(grid)), [grid]);
  const [pos, setPos] = useState(grid.start);
  const [moves, setMoves] = useState(0);
  const [cost, setCost] = useState(0);
  const [started, setStarted] = useState(false);
  const [ghostStep, setGhostStep] = useState(0);
  const [playerFinish, setPlayerFinish] = useState<number | null>(null);
  const [ghostFinish, setGhostFinish] = useState<number | null>(null);
  const order = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const restart = useCallback(() => {
    setPos(grid.start);
    setMoves(0);
    setCost(0);
    setStarted(false);
    setGhostStep(0);
    setPlayerFinish(null);
    setGhostFinish(null);
    order.current = 0;
    boxRef.current?.focus();
  }, [grid]);

  // A new maze means a new game.
  useEffect(() => restart(), [restart]);

  const path = optimal.path;
  const ghostCell = path.length > 0 ? path[Math.min(ghostStep, path.length - 1)] : grid.start;

  // A* walks its path one cell at a time once you make your first move.
  useEffect(() => {
    if (!started || !optimal.found || ghostFinish !== null) return;
    const timer = setInterval(() => setGhostStep((s) => Math.min(s + 1, path.length - 1)), GHOST_MS);
    return () => clearInterval(timer);
  }, [started, optimal.found, path.length, ghostFinish]);

  // Record A*'s finish position once, outside any state updater.
  useEffect(() => {
    if (started && optimal.found && ghostFinish === null && ghostStep >= path.length - 1) {
      setGhostFinish(++order.current);
    }
  }, [started, optimal.found, ghostStep, path.length, ghostFinish]);

  const move = (dx: number, dy: number) => {
    if (playerFinish !== null || !optimal.found) return;
    const x = xOf(grid, pos) + dx;
    const y = yOf(grid, pos) + dy;
    if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) return;
    const next = y * grid.width + x;
    if (isWall(grid, next)) return;
    setStarted(true);
    setPos(next);
    setMoves((m) => m + 1);
    setCost((c) => c + moveCost(grid, pos, next));
    if (next === grid.end) setPlayerFinish(++order.current);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const d = KEYS[e.key];
    if (!d) return;
    e.preventDefault();
    move(d[0], d[1]);
  };

  const trail = path.slice(0, ghostStep + 1);
  let message = "Click the maze, then use the arrow keys (or W A S D) to reach the red exit. A* starts when you do.";
  if (!optimal.found) message = "No path exists in this maze. Load another maze or remove some walls.";
  else if (playerFinish !== null && ghostFinish === null) message = `You reached the exit first! Your path cost ${formatCost(cost)}.`;
  else if (playerFinish !== null && ghostFinish !== null)
    message =
      (playerFinish < ghostFinish ? "You beat A*. " : "A* got there first. ") +
      `Your path cost ${formatCost(cost)} in ${moves} moves. A*'s cost was ${formatCost(optimal.cost)}` +
      (cost <= optimal.cost + 1e-9 ? ": you found the cheapest path too." : `, which is the cheapest possible (you paid ${formatCost(cost - optimal.cost)} extra).`);
  else if (ghostFinish !== null) message = "A* has reached the exit. Keep going to finish and compare your cost.";
  else if (started) message = `Moves: ${moves}  ·  cost so far: ${formatCost(cost)}`;

  return (
    <section className="panel" aria-label="Play against A*">
      <header className="panel-head">
        <h3>You vs A*</h3>
        <button onClick={restart}>Play again</button>
      </header>
      <div
        ref={boxRef}
        className="play-box"
        tabIndex={0}
        role="application"
        aria-label="Maze game. Use the arrow keys or W A S D to move."
        onKeyDown={onKeyDown}
      >
        <GridCanvas
          grid={grid}
          label="Play against A*"
          path={trail}
          markers={[
            { cell: ghostCell, color: COLORS.ghost },
            { cell: pos, color: COLORS.player },
          ]}
        />
      </div>
      <p className="stat" aria-live="polite">
        {message}
      </p>
      <div className="dpad" role="group" aria-label="Move buttons">
        <button onClick={() => move(0, -1)} aria-label="Move up">▲</button>
        <button onClick={() => move(-1, 0)} aria-label="Move left">◀</button>
        <button onClick={() => move(0, 1)} aria-label="Move down">▼</button>
        <button onClick={() => move(1, 0)} aria-label="Move right">▶</button>
      </div>
      <p className="field-help">
        <i className="swatch" style={{ background: COLORS.player }} /> You &nbsp;
        <i className="swatch" style={{ background: COLORS.ghost }} /> A* &nbsp; Walls block you and mud costs
        5, so the cheapest route is not always the shortest.
      </p>
    </section>
  );
}
