"use client";

import { AlgorithmName } from "@/core/types";
import { ALGORITHM_LABELS } from "@/core/algorithms";

interface Props {
  racers: AlgorithmName[];
  value: AlgorithmName | null;
  locked: boolean;
  onChange: (name: AlgorithmName | null) => void;
}

/** Pick the algorithm you think will explore the fewest cells, before the race. */
export function Predict({ racers, value, locked, onChange }: Props) {
  if (racers.length < 2) return <p className="field-help">Pick at least two racers to make a prediction.</p>;
  return (
    <fieldset className="predict" disabled={locked}>
      <legend className="visually-hidden">Which algorithm will explore the fewest cells?</legend>
      {racers.map((name) => (
        <label key={name} className="check">
          <input
            type="radio"
            name="prediction"
            checked={value === name}
            onChange={() => onChange(name)}
          />
          {ALGORITHM_LABELS[name]}
        </label>
      ))}
      {value && !locked && (
        <button onClick={() => onChange(null)} style={{ alignSelf: "flex-start" }}>
          Clear prediction
        </button>
      )}
    </fieldset>
  );
}
