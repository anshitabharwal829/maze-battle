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
}

export function RaceArena({ grid, racers, race, handlers }: Props) {
  return (
    <div className="arena">
      {racers.map((name) => (
        <RacerPanel
          key={name}
          name={name}
          grid={grid}
          runner={race?.runners.find((r) => r.name === name) ?? null}
          handlers={handlers}
        />
      ))}
    </div>
  );
}