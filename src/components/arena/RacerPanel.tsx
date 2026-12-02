"use client";

import { useMemo } from "react";
import { AlgorithmName, Grid } from "@/core/types";
import { ALGORITHM_LABELS } from "@/core/algorithms";
import { Runner, snapshotAt } from "@/engine/runner";
import { describeNow } from "@/lib/explain";
import type { EditorHandlers } from "@/hooks/useGridEditor";
import { GridCanvas } from "./GridCanvas";
import { AlgorithmInfo } from "./AlgorithmInfo";

interface Props {
  name: AlgorithmName;
  grid: Grid;
  runner: Runner | null;
  handlers: EditorHandlers;
  diagonal: boolean;
  running: boolean;
  /** When set, show the race as it looked after this many steps. */
  replayStep: number | null;
  /** Colour explored cells by when they were explored. */
  heatmap: boolean;
}

export function RacerPanel({ name, grid, runner, handlers, diagonal, running, replayStep, heatmap }: Props) {
  const label = ALGORITHM_LABELS[name];
  const total = runner?.visitOrder.length ?? 0;

  // What to draw: the live state, or a rebuilt snapshot while scrubbing.
  const view = useMemo(() => {
    if (!runner) return null;
    if (replayStep !== null) {
      const step = Math.min(replayStep, total);
      const snap = snapshotAt(runner.grid, runner.visitOrder, step, diagonal);
      return { ...snap, step, last: step > 0 ? runner.visitOrder[step - 1] : -1 };
    }
    const frontier = new Uint8Array(grid.width * grid.height);
    runner.frontier.forEach((c) => (frontier[c] = 1));
    return { visited: runner.visited, frontier, step: total, last: runner.lastCell };
    // The runner mutates in place, so recompute on every render while live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runner, replayStep, diagonal, grid, total, runner?.explored]);

  const heat = useMemo(() => {
    if (!heatmap || !runner || !view) return null;
    const order = new Int32Array(grid.width * grid.height);
    for (let k = 0; k < view.step; k++) order[runner.visitOrder[k]] = k + 1;
    return order;
  }, [heatmap, runner, view, grid]);

  const finishedAtView = !!runner?.done && (view?.step ?? 0) >= total;
  const path = finishedAtView && runner?.result?.found ? runner.result.path : null;
  const frontierSize = view ? view.frontier.reduce((a, b) => a + b, 0) : 0;
  const text = describeNow(
    grid,
    view?.last ?? -1,
    frontierSize,
    view?.step ?? 0,
    finishedAtView && runner?.result ? runner.result : null,
    !runner,
  );

  return (
    <section className="panel" aria-label={`${label} race`}>
      <header className="panel-head">
        <h3>{label}</h3>
        {runner?.done && runner.finishOrder > 0 && (
          <span className="badge">#{runner.finishOrder}</span>
        )}
      </header>
      <GridCanvas
        grid={grid}
        label={`${label} search`}
        visited={view?.visited}
        frontier={view?.frontier}
        heat={heat}
        heatMax={Math.max(1, view?.step ?? 1)}
        path={path}
        handlers={handlers}
      />
      {/* Polite announcements, but not on every tick while the race is animating. */}
      <p className="stat" aria-live={running ? "off" : "polite"}>
        {text}
      </p>
      <AlgorithmInfo name={name} />
    </section>
  );
}
