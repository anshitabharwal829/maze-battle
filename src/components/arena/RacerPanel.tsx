"use client";

import { AlgorithmName, Grid } from "@/core/types";
import { ALGORITHM_LABELS } from "@/core/algorithms";
import { Runner } from "@/engine/runner";
import { formatCost } from "@/lib/format";
import type { EditorHandlers } from "@/hooks/useGridEditor";
import { GridCanvas } from "./GridCanvas";

interface Props {
  name: AlgorithmName;
  grid: Grid;
  runner: Runner | null;
  handlers: EditorHandlers;
}

function statusText(runner: Runner | null): string {
  if (!runner) return "Ready";
  if (!runner.done) return `Exploring… ${runner.explored}`;
  const result = runner.result;
  if (!result?.found) return `No path · explored ${runner.explored}`;
  return `Cost ${formatCost(result.cost)} · explored ${runner.explored}`;
}

export function RacerPanel({ name, grid, runner, handlers }: Props) {
  const label = ALGORITHM_LABELS[name];
  const path = runner?.done && runner.result?.found ? runner.result.path : null;

  return (
    <section className="panel">
      <header className="panel-head">
        <h3>{label}</h3>
        {runner?.done && runner.finishOrder > 0 && (
          <span className="badge">#{runner.finishOrder}</span>
        )}
      </header>
      <GridCanvas
        grid={grid}
        label={`${label} search`}
        visited={runner?.visited}
        path={path}
        handlers={handlers}
      />
      <p className="stat">{statusText(runner)}</p>
    </section>
  );
}