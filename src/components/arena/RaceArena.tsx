"use client";

import { AlgorithmName, Grid } from "@/core/types";
import { Race } from "@/engine/race";
import type { EditorHandlers } from "@/hooks/useGridEditor";
import { RacerPanel } from "./RacerPanel";

interface Props {
  grid: Grid;
  racers: AlgorithmName[];
  race: Race | null;
  handlers: EditorHandlers;
  diagonal: boolean;
  running: boolean;
  replayStep: number | null;
  heatmap: boolean;
}

export function RaceArena({ grid, racers, race, handlers, diagonal, running, replayStep, heatmap }: Props) {
  return (
    <div className="arena">
      {racers.map((name) => (
        <RacerPanel
          key={name}
          name={name}
          grid={grid}
          runner={race?.runners.find((r) => r.name === name) ?? null}
          handlers={handlers}
          diagonal={diagonal}
          running={running}
          replayStep={replayStep}
          heatmap={heatmap}
        />
      ))}
    </div>
  );
}
