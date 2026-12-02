"use client";

export type RaceStatus = "idle" | "running" | "paused" | "done";

interface Props {
  status: RaceStatus;
  speed: number;
  diagonal: boolean;
  onRace: () => void;
  onTogglePause: () => void;
  onReset: () => void;
  onSpeed: (value: number) => void;
  onDiagonal: (value: boolean) => void;
}

export function Toolbar({
  status,
  speed,
  diagonal,
  onRace,
  onTogglePause,
  onReset,
  onSpeed,
  onDiagonal,
}: Props) {
  const racing = status === "running" || status === "paused";

  return (
    <div className="toolbar">
      {racing ? (
        <button onClick={onTogglePause}>{status === "running" ? "Pause" : "Resume"}</button>
      ) : (
        <button className="primary" onClick={onRace}>
          Race
        </button>
      )}
      <button onClick={onReset} disabled={status === "idle"}>
        Reset
      </button>
      <label className="inline">
        Speed
        <input
          type="range"
          min={1}
          max={10}
          step={1}
          value={speed}
          onChange={(e) => onSpeed(Number(e.target.value))}
        />
        <span className="num">{speed}</span>
      </label>
      <label className="inline">
        <input
          type="checkbox"
          checked={diagonal}
          onChange={(e) => onDiagonal(e.target.checked)}
        />
        Diagonal moves
      </label>
    </div>
  );
}