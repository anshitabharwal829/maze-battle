"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlgorithmName, Grid, HeuristicName } from "@/core/types";
import { DEFAULT_RACERS, ALGORITHM_LABELS } from "@/core/algorithms";
import { cloneGrid } from "@/core/grid";
import {
  astarTrap,
  carveMaze,
  createWallGrid,
  mulberry32,
  muddyCrossing,
  openField,
  sampleMaze,
} from "@/core/generators";
import { Race } from "@/engine/race";
import { Brush, useGridEditor } from "@/hooks/useGridEditor";
import { useAnimationLoop } from "@/hooks/useAnimationLoop";
import { useRaceHistory } from "@/hooks/useRaceHistory";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { usePlayerName } from "@/hooks/usePlayerName";
import { Logo } from "@/components/ui/Logo";
import { NameGate } from "@/components/ui/NameGate";
import { usePlayScores } from "@/hooks/usePlayScores";
import { useCompletedChallenges } from "@/hooks/useCompletedChallenges";
import { fromGrid, loadSession, saveSession, toSession } from "@/lib/persist";
import { decodeGrid, encodeGrid } from "@/lib/share";
import { Challenge, CHALLENGES, PresetId } from "@/lib/challenges";
import { AlgorithmPicker } from "@/components/controls/AlgorithmPicker";
import { BrushPicker } from "@/components/controls/BrushPicker";
import { Challenges } from "@/components/controls/Challenges";
import { EXPERIMENTS, Experiment, Experiments } from "@/components/controls/Experiments";
import { HeuristicPicker } from "@/components/controls/HeuristicPicker";
import { MazePicker } from "@/components/controls/MazePicker";
import { MazeTools } from "@/components/controls/MazeTools";
import { Predict } from "@/components/controls/Predict";
import { TimelineScrubber } from "@/components/controls/TimelineScrubber";
import { RaceStatus, Toolbar } from "@/components/controls/Toolbar";
import { StatsChart } from "@/components/charts/StatsChart";
import { Section } from "@/components/ui/Section";
import { RaceArena } from "@/components/arena/RaceArena";
import { Podium } from "@/components/arena/Podium";
import { Legend } from "@/components/arena/Legend";
import { Summary } from "@/components/arena/Summary";
import { History } from "@/components/arena/History";
import { Leaderboard } from "@/components/arena/Leaderboard";
import { PredictionResult } from "@/components/arena/PredictionResult";
import { ChallengeBanner } from "@/components/arena/ChallengeBanner";
import { PlayMode } from "@/components/arena/PlayMode";

const PRESET_MAKERS: Record<PresetId, () => Grid> = {
  sample: sampleMaze,
  open: () => openField(),
  muddy: muddyCrossing,
  trap: astarTrap,
};

type Mode = "race" | "play" | "board";

export default function MazeBattle() {
  const [grid, setGrid] = useState<Grid>(() => sampleMaze());
  const [brush, setBrush] = useState<Brush>("wall");
  const [racers, setRacers] = useState<AlgorithmName[]>(DEFAULT_RACERS);
  const [diagonal, setDiagonal] = useState(false);
  const [heuristic, setHeuristic] = useState<HeuristicName>("standard");
  const [heatmap, setHeatmap] = useState(false);
  const [speed, setSpeed] = useState(3);
  const [status, setStatus] = useState<RaceStatus>("idle");
  const [replayStep, setReplayStep] = useState<number | null>(null);
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [prediction, setPrediction] = useState<AlgorithmName | null>(null);
  const [mode, setMode] = useState<Mode>("race");
  const [generating, setGenerating] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [shareLink, setShareLink] = useState("");
  const [, setVersion] = useState(0);
  const raceRef = useRef<Race | null>(null);
  const savedRace = useRef<Race | null>(null);
  const genRef = useRef<Generator<number, void, void> | null>(null);
  /** Ticks the current race has advanced. Lets us rebuild it after a refresh. */
  const ticksRef = useRef(0);
  const [hydrated, setHydrated] = useState(false);

  const history = useRaceHistory();
  const leaderboard = useLeaderboard();
  const player = usePlayerName();
  const playScores = usePlayScores();
  const completed = useCompletedChallenges();
  const { record: recordHistory } = history;
  const { record: recordStats } = leaderboard;

  // Save each finished race once: to the history and to the leaderboard.
  useEffect(() => {
    const finished = raceRef.current;
    if (status !== "done" || !finished || savedRace.current === finished) return;
    savedRace.current = finished;
    recordHistory(finished, diagonal, experiment?.title ?? challenge?.title ?? null);
    recordStats(finished);
  }, [status, diagonal, experiment, challenge, recordHistory, recordStats]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const reset = useCallback(() => {
    if (raceRef.current) setPrediction(null); // a new race needs a new prediction
    raceRef.current = null;
    setStatus("idle");
    setReplayStep(null);
    refresh();
  }, [refresh]);

  // Restore the saved session (or a shared maze from the link) once, after mount.
  useEffect(() => {
    const saved = loadSession();
    if (saved) {
      const restoredGrid = fromGrid(saved.grid);
      setGrid(restoredGrid);
      setBrush(saved.brush);
      setRacers(saved.racers);
      setDiagonal(saved.diagonal);
      setHeuristic(saved.heuristic);
      setHeatmap(saved.heatmap);
      setSpeed(saved.speed);
      setExperiment(EXPERIMENTS.find((e) => e.id === saved.experimentId) ?? null);
      if (saved.ticks !== null && saved.status !== "idle") {
        const restored = new Race(cloneGrid(restoredGrid), saved.racers, {
          diagonal: saved.diagonal,
          heuristic: saved.heuristic,
        });
        restored.tick(saved.ticks); // races are deterministic, so this lands on the same spot
        ticksRef.current = saved.ticks;
        raceRef.current = restored;
        if (restored.isDone) savedRace.current = restored; // already in the history
        // Never resume on its own after a refresh: a running race comes back paused.
        setStatus(restored.isDone ? "done" : "paused");
        setReplayStep(restored.isDone ? saved.replayStep : null);
      }
    }
    // A link like #m=... opens that exact maze, replacing whatever was saved.
    if (window.location.hash.startsWith("#m=")) {
      const shared = decodeGrid(window.location.hash.slice(3));
      if (shared) {
        setGrid(shared);
        setExperiment(null);
        raceRef.current = null;
        ticksRef.current = 0;
        setStatus("idle");
        setReplayStep(null);
      }
      window.history.replaceState(null, "", window.location.pathname);
    }
    setHydrated(true);
  }, []);

  // Save after every render, once restored. It is a few KB, so this is cheap.
  useEffect(() => {
    if (!hydrated) return;
    saveSession(
      toSession({
        grid,
        brush,
        racers,
        diagonal,
        heuristic,
        heatmap,
        speed,
        experimentId: experiment?.id ?? null,
        ticks: raceRef.current ? ticksRef.current : null,
        status,
        replayStep,
      }),
    );
  });

  // Any edit to the maze invalidates the current race.
  const handlers = useGridEditor(grid, brush, reset);

  const clearGuides = () => {
    setExperiment(null);
    setChallenge(null);
  };

  const newRace = () => {
    ticksRef.current = 0;
    return new Race(cloneGrid(grid), racers, { diagonal, heuristic });
  };

  const startRace = () => {
    if (generating) return;
    raceRef.current = newRace();
    setReplayStep(null);
    setStatus("running");
    refresh();
  };

  const stepOnce = () => {
    if (generating) return;
    const race = (raceRef.current ??= newRace());
    race.tick(1);
    ticksRef.current += 1;
    setStatus(race.isDone ? "done" : "paused");
    refresh();
  };

  const runExperiment = (e: Experiment) => {
    setGrid(PRESET_MAKERS[e.preset]());
    setRacers(e.racers);
    setDiagonal(e.diagonal ?? false);
    setHeuristic(e.heuristic ?? "standard");
    setChallenge(null);
    setExperiment(e);
    setMode("race");
    reset();
  };

  const selectChallenge = (id: string) => {
    const c = CHALLENGES.find((x) => x.id === id);
    if (!c) return;
    setGrid(PRESET_MAKERS[c.preset]());
    setRacers(c.racers);
    setDiagonal(false);
    setHeuristic("standard");
    setExperiment(null);
    setChallenge(c);
    setMode("race");
    reset();
  };

  const startGenerate = () => {
    const next = createWallGrid(grid.width, grid.height);
    genRef.current = carveMaze(next, mulberry32(Date.now()));
    setGrid(next);
    clearGuides();
    setGenerating(true);
    reset();
  };

  const share = async () => {
    const link = `${window.location.origin}${window.location.pathname}#m=${encodeGrid(grid)}`;
    try {
      await navigator.clipboard.writeText(link);
      setShareLink("");
      setShareMessage("Link copied. Anyone who opens it gets this exact maze.");
    } catch {
      setShareLink(link);
      setShareMessage("Couldn't copy automatically. Copy the link below.");
    }
  };

  // Maze carving animation: a few cells per frame.
  useAnimationLoop(
    () => {
      const gen = genRef.current;
      if (!gen) return setGenerating(false);
      for (let i = 0; i < 4; i++) {
        if (gen.next().done) {
          genRef.current = null;
          setGenerating(false);
          break;
        }
      }
      refresh();
    },
    generating,
    30,
  );

  useAnimationLoop(
    () => {
      const race = raceRef.current;
      if (!race) return;
      race.tick(speed);
      ticksRef.current += speed;
      if (race.isDone) setStatus("done");
      refresh();
    },
    status === "running",
  );

  const race = raceRef.current;
  const maxSteps = race ? Math.max(...race.runners.map((r) => r.visitOrder.length)) : 0;
  const first = race?.podium[0];
  const announcement =
    status === "running"
      ? "Race started."
      : status === "paused"
        ? "Race paused."
        : status === "done" && first
          ? `Race finished. ${ALGORITHM_LABELS[first.name]} finished first.`
          : "";
  const playing = mode === "play";
  const board = mode === "board";

  return (
    <div className="shell">
      {player.ready && !player.name && <NameGate onSubmit={player.save} />}
      <header className="top">
        <h1 className="brand">
          <Logo />
          Maze Battle
        </h1>
        <p className="brand-tag">Pathfinding Algorithm Arena</p>
        {player.name && (
          <p className="player-chip">
            Playing as <strong>{player.name}</strong>{" "}
            <button onClick={player.forget}>Change name</button>
          </p>
        )}
        <p className="sub">
          Design a maze and compare how BFS, DFS, Dijkstra, A* and Greedy search find their way to
          the exit. Mud and water carry a higher movement cost, so the shortest route is not always
          the cheapest one.
        </p>
      </header>

      <aside className="sidebar" aria-label="Controls">
        <Section title="Try this" help="Guided experiments. Each loads a setup and tells you what to look for.">
          <Experiments activeId={experiment?.id ?? null} onRun={runExperiment} />
        </Section>
        <Section title="Challenges" help="Build a maze that meets the goal, then check it.">
          <Challenges activeId={challenge?.id ?? null} done={completed.done} onSelect={selectChallenge} />
        </Section>
        {!playing && (
          <>
            <Section title="Race" help="Start the race, or step through it one cell at a time.">
              <Toolbar
                status={status}
                busy={generating}
                speed={speed}
                diagonal={diagonal}
                onRace={startRace}
                onTogglePause={() => setStatus((s) => (s === "running" ? "paused" : "running"))}
                onStep={stepOnce}
                onReset={reset}
                onSpeed={setSpeed}
                onDiagonal={(value) => {
                  setDiagonal(value);
                  reset();
                }}
              />
            </Section>
          </>
        )}
        <Section title="Maze" help="Start from a preset, carve a new one, or share yours.">
          <MazePicker
            onLoad={(next) => {
              setGrid(next);
              clearGuides();
              reset();
            }}
          />
          <MazeTools
            generating={generating}
            shareMessage={shareMessage}
            shareLink={shareLink}
            onGenerate={startGenerate}
            onShare={share}
          />
        </Section>
        {!playing && (
          <>
            <Section title="Draw" help="Pick a brush, then click or drag on any grid.">
              <BrushPicker brush={brush} onChange={setBrush} />
            </Section>
            <Section title="Racers" help="Choose which algorithms compete (at least one).">
              <AlgorithmPicker
                selected={racers}
                onChange={(next) => {
                  setRacers(next);
                  setPrediction((p) => (p && next.includes(p) ? p : null));
                  clearGuides();
                  reset();
                }}
              />
            </Section>
            <Section title="Heuristic lab" help="Change the guess A* and Greedy use, and see what breaks.">
              <HeuristicPicker
                value={heuristic}
                onChange={(h) => {
                  setHeuristic(h);
                  reset();
                }}
              />
            </Section>
            <Section title="View" help="Different ways to look at the same race.">
              <label className="check">
                <input type="checkbox" checked={heatmap} onChange={(e) => setHeatmap(e.target.checked)} />
                <span>
                  Heatmap
                  <small>Colour explored cells by when they were explored, early to late.</small>
                </span>
              </label>
            </Section>
          </>
        )}
      </aside>

      <aside className="history-side" aria-label="Recent races">
        <History entries={history.entries} onClear={history.clear} />
      </aside>

      <main className="main" id="main" tabIndex={-1}>
        {mode === "race" && (
          <Section title="Predict" help="Before racing: which one will explore the fewest cells?">
            <Predict racers={racers} value={prediction} locked={!!race} onChange={setPrediction} />
          </Section>
        )}

        <div className="mode-tabs" role="group" aria-label="Mode">
          <button aria-pressed={mode === "race"} onClick={() => {
              setMode("race");
              startRace();
            }}>
            Watch the race
          </button>
          <button aria-pressed={playing} onClick={() => setMode("play")}>
            Play against A*
          </button>
          <button aria-pressed={board} onClick={() => setMode("board")}>
            🏆 Leaderboard
          </button>
        </div>

        {challenge && <ChallengeBanner key={challenge.id} challenge={challenge} grid={grid} onPass={completed.complete} />}
        {experiment && (
          <div className="callout">
            <strong>{experiment.title}: what to look for</strong>
            {experiment.lookFor}
          </div>
        )}

        {board ? (
          <Leaderboard
            stats={leaderboard.stats}
            play={playScores.scores}
            playerName={player.name ?? "You"}
            onClear={() => {
              leaderboard.clear();
              playScores.clear();
            }}
          />
        ) : playing ? (
          <PlayMode grid={grid} playerName={player.name ?? "You"} onResult={playScores.record} />
        ) : (
          <>
            <Legend heatmap={heatmap} />
            <RaceArena
              grid={grid}
              racers={racers}
              race={race}
              handlers={handlers}
              diagonal={diagonal}
              running={status === "running"}
              replayStep={status === "done" ? replayStep : null}
              heatmap={heatmap}
            />
          </>
        )}
        <p className="visually-hidden" role="status">
          {announcement}
        </p>
      </main>

      <div className="results-area">
        {mode === "race" && race && status === "done" && (
          <>
            <TimelineScrubber max={maxSteps} value={replayStep} onChange={setReplayStep} />
            {prediction && <PredictionResult race={race} prediction={prediction} />}
            <Summary race={race} heuristic={heuristic} />
          </>
        )}
        {mode === "race" && race && (
          <div className="results">
            {status === "done" && <Podium race={race} />}
            <StatsChart runners={race.runners} />
          </div>
        )}
      </div>
    </div>
  );
}
