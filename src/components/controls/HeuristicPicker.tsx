"use client";

import { useId } from "react";
import type { HeuristicName } from "@/core/types";

export const HEURISTICS: Array<{ id: HeuristicName; label: string; note: string }> = [
  {
    id: "standard",
    label: "Standard (Manhattan)",
    note: "Counts the rows and columns to the exit. Never overestimates, so A* stays optimal. (With diagonal moves it uses the matching diagonal distance.)",
  },
  {
    id: "euclidean",
    label: "Euclidean (straight line)",
    note: "Distance as the crow flies. Safe, but a looser guess than Manhattan, so A* explores more cells.",
  },
  {
    id: "zero",
    label: "Zero (no guess)",
    note: "With no guess at all, A* has nothing to steer by and behaves exactly like Dijkstra.",
  },
  {
    id: "overestimate",
    label: "Overestimate (×3)",
    note: "A deliberately inflated guess. Fast, but A* can trust a bad route and stop finding the cheapest path. Try it on the A* trap with diagonal moves.",
  },
];

interface Props {
  value: HeuristicName;
  onChange: (value: HeuristicName) => void;
}

export function HeuristicPicker({ value, onChange }: Props) {
  const id = useId();
  const current = HEURISTICS.find((h) => h.id === value) ?? HEURISTICS[0];
  return (
    <div className="field">
      <label className="field-head" htmlFor={id}>
        Guess used by A* and Greedy
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as HeuristicName)}>
        {HEURISTICS.map((h) => (
          <option key={h.id} value={h.id}>
            {h.label}
          </option>
        ))}
      </select>
      <span className="field-help">{current.note}</span>
    </div>
  );
}
