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
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

/** You against A*. Walk to the exit with the arrow keys while A* walks its best path. */
/** Copy of the maze with the exit moved to a random open cell that can be reached from the start. */
function withRandomExit(base: Grid): Grid {
  const candidates: number[] = [];
  for (let i = 0; i < base.cells.length; i++) if (i !== base.start && !isWall(base, i)) candidates.push(i);
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  for (const end of candidates.slice(0, 40)) {
    const g = { ...cloneGrid(base), end };
    if (solve("astar", g).found) return g;
  }
  return base;
}

export function PlayMode({
  grid: baseGrid,
  playerName = "You",
  onResult,
}: {
  grid: Grid;
  playerName?: string;
  /** Called once per game when you reach the exit. */
  onResult?: (won: boolean, cost: number, optimalCost: number) => void;
}) {
  const [grid, setGrid] = useState(baseGrid);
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
    const g = withRandomExit(baseGrid);
    setGrid(g);
    setPos(g.start);
    setMoves(0);
    setCost(0);
    setStarted(false);
    setGhostStep(0);
    setPlayerFinish(null);
    setGhostFinish(null);
    order.current = 0;
    boxRef.current?.focus();
  }, [baseGrid]);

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

  // Report your score once, the moment you reach the exit.
  useEffect(() => {
    if (playerFinish !== null) onResult?.(ghostFinish === null, cost, optimal.cost);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerFinish]);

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
  let message = "Click the maze, then use the arrow keys to reach the red exit. A* starts when you do.";
  if (!optimal.found) message = "No path exists in this maze. Load another maze or remove some walls.";
  else if (playerFinish !== null && ghostFinish === null) message = `${playerName} reached the exit first! The path cost ${formatCost(cost)}.`;
  else if (playerFinish !== null && ghostFinish !== null)
    message =
      (playerFinish < ghostFinish ? `${playerName} beat A*. ` : "A* got there first. ") +
      `${playerName}'s path cost ${formatCost(cost)} in ${moves} moves. A*'s cost was ${formatCost(optimal.cost)}` +
      (cost <= optimal.cost + 1e-9 ? `: ${playerName} found the cheapest path too.` : `, which is the cheapest possible (${playerName} paid ${formatCost(cost - optimal.cost)} extra).`);
  else if (ghostFinish !== null) message = "A* has reached the exit. Keep going to finish and compare your cost.";
  else if (started) message = `Moves: ${moves}  ·  cost so far: ${formatCost(cost)}`;

  return (
    <section className="panel" aria-label="Play against A*">
      <header className="panel-head">
        <h3>{playerName} vs A*</h3>
        <button onClick={restart}>Play again</button>
      </header>
      <div
        ref={boxRef}
        className="play-box"
        tabIndex={0}
        role="application"
        aria-label="Maze game. Use the arrow keys to move."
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
        <i className="swatch" style={{ background: COLORS.player }} /> {playerName} &nbsp;
        <i className="swatch" style={{ background: COLORS.ghost }} /> A* &nbsp; Walls block you and mud costs
        5, so the cheapest route is not always the shortest.
      </p>
    </section>
  );
}
