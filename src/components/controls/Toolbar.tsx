"use client";

import { useId } from "react";
import { Icon } from "@/components/ui/Icon";

export type RaceStatus = "idle" | "running" | "paused" | "done";

interface Props {
  status: RaceStatus;
  /** Disable starting a race (e.g. while a maze is being carved). */
  busy?: boolean;
  speed: number;
  diagonal: boolean;
  onRace: () => void;
  onTogglePause: () => void;
  onStep: () => void;
  onReset: () => void;
  onSpeed: (value: number) => void;
  onDiagonal: (value: boolean) => void;
}

export function Toolbar({
  status,
  busy = false,
  speed,
  diagonal,
  onRace,
  onTogglePause,
  onStep,
  onReset,
  onSpeed,
  onDiagonal,
}: Props) {
  const racing = status === "running" || status === "paused";
  const speedId = useId();
  const diagId = useId();

  return (
    <>
      <div className="row">
        {racing ? (
          <button onClick={onTogglePause}>
            <Icon name={status === "running" ? "pause" : "play"} />
            {status === "running" ? "Pause" : "Resume"}
          </button>
        ) : (
          <button className="primary" onClick={onRace} disabled={busy}>
            <Icon name="play" />
            Race
          </button>
        )}
        <button
          onClick={onStep}
          disabled={busy || status === "running" || status === "done"}
          title="Advance every racer by one cell"
        >
          <Icon name="step" />
          Step
        </button>
        <button onClick={onReset} disabled={status === "idle"}>
          <Icon name="reset" />
          Reset
        </button>
      </div>

      <div className="field">
        <label className="field-head" htmlFor={speedId}>
          <span>Speed</span>
          <span className="num">{speed}</span>
        </label>
        <input
          id={speedId}
          type="range"
          min={1}
          max={10}
          step={1}
          value={speed}
          onChange={(e) => onSpeed(Number(e.target.value))}
        />
        <span className="field-help">Cells each racer explores per tick. Go slow to follow along.</span>
      </div>

      <label className="check" htmlFor={diagId}>
        <input
          id={diagId}
          type="checkbox"
          checked={diagonal}
          onChange={(e) => onDiagonal(e.target.checked)}
        />
        <span>
          Diagonal moves
          <small>Allow 8 directions. Diagonal steps cost about 1.4× more.</small>
        </span>
      </label>
    </>
  );
}
