"use client";

import { AlgorithmName } from "@/core/types";
import { ALGORITHM_LABELS } from "@/core/algorithms";

const ORDER: AlgorithmName[] = ["bfs", "dfs", "dijkstra", "astar", "greedy"];

interface Props {
  selected: AlgorithmName[];
  onChange: (next: AlgorithmName[]) => void;
}

export function AlgorithmPicker({ selected, onChange }: Props) {
  const toggle = (name: AlgorithmName) => {
    const on = selected.includes(name);
    if (on && selected.length === 1) return; // keep at least one racer
    const next = on ? selected.filter((n) => n !== name) : [...selected, name];
    onChange(ORDER.filter((n) => next.includes(n)));
  };

  return (
    <div className="group">
      <span className="group-label">Racers</span>
      {ORDER.map((name) => (
        <label key={name} className="inline">
          <input
            type="checkbox"
            checked={selected.includes(name)}
            onChange={() => toggle(name)}
          />
          {ALGORITHM_LABELS[name]}
        </label>
      ))}
    </div>
  );
}