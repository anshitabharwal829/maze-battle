"use client";

import { useCallback, useRef, useState } from "react";
import { AlgorithmName, Grid } from "@/core/types";
import { DEFAULT_RACERS } from "@/core/algorithms";
import { cloneGrid } from "@/core/grid";
import { sampleMaze } from "@/core/generators/presets";
import { Race } from "@/engine/race";
import { Brush, useGridEditor } from "@/hooks/useGridEditor";
import { useAnimationLoop } from "@/hooks/useAnimationLoop";
import { AlgorithmPicker } from "@/components/controls/AlgorithmPicker";
import { BrushPicker } from "@/components/controls/BrushPicker";
import { MazePicker } from "@/components/controls/MazePicker";
import { RaceStatus, Toolbar } from "@/components/controls/Toolbar";
import { StatsChart } from "@/components/charts/StatsChart";
import { RaceArena } from "@/components/arena/RaceArena";
import { Podium } from "@/components/arena/Podium";

export default function MazeBattle() {
  const [grid, setGrid] = useState<Grid>(() => sampleMaze());
  const [brush, setBrush] = useState<Brush>("wall");
  const [racers, setRacers] = useState<AlgorithmName[]>(DEFAULT_RACERS);
  const [diagonal, setDiagonal] = useState(false);
  const [speed, setSpeed] = useState(3);
  const [status, setStatus] = useState<RaceStatus>("idle");
  const [, setVersion] = useState(0);
  const raceRef = useRef<Race | null>(null);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const reset = useCallback(() => {
    raceRef.current = null;
    setStatus("idle");
    refresh();
  }, [refresh]);

  // Any edit to the maze invalidates the current race.
  const handlers = useGridEditor(grid, brush, reset);

  const startRace = () => {
    raceRef.current = new Race(cloneGrid(grid), racers, { diagonal });
    setStatus("running");
    refresh();
  };

  useAnimationLoop(
    () => {
      const race = raceRef.current;
      if (!race) return;
      race.tick(speed);
      if (race.isDone) setStatus("done");
      refresh();
    },
    status === "running",
  );

  const race = raceRef.current;

  return (
    <main className="page">
      <header className="top">
        <h1>Maze Battle</h1>
        <p className="sub">
          Draw on any grid, then race BFS, DFS, Dijkstra and A* to the exit. Mud and water cost
          more to cross, so the shortest path is not always the cheapest.
        </p>
      </header>

      <div className="controls">
        <Toolbar
          status={status}
          speed={speed}
          diagonal={diagonal}
          onRace={startRace}
          onTogglePause={() => setStatus((s) => (s === "running" ? "paused" : "running"))}
          onReset={reset}
          onSpeed={setSpeed}
          onDiagonal={(value) => {
            setDiagonal(value);
            reset();
          }}
        />
        <BrushPicker brush={brush} onChange={setBrush} />
        <MazePicker
          onLoad={(next) => {
            setGrid(next);
            reset();
          }}
        />
        <AlgorithmPicker
          selected={racers}
          onChange={(next) => {
            setRacers(next);
            reset();
          }}
        />
      </div>

      <RaceArena grid={grid} racers={racers} race={race} handlers={handlers} />

      {race && (
        <div className="results">
          <StatsChart runners={race.runners} />
          {status === "done" && <Podium race={race} />}
        </div>
      )}
    </main>
  );
}
