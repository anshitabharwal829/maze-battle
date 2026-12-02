"use client";

import { useId } from "react";

interface Props {
  /** Total steps in the longest run. */
  max: number;
  /** Current step, or null for "the end". */
  value: number | null;
  onChange: (step: number | null) => void;
}

/** Replay slider shown after a race ends. Drag back to watch it again. */
export function TimelineScrubber({ max, value, onChange }: Props) {
  const id = useId();
  const current = value ?? max;
  return (
    <section className="card">
      <div className="field">
        <label className="field-head" htmlFor={id}>
          <h3 style={{ margin: 0 }}>Replay</h3>
          <span className="num">
            step {current} of {max}
          </span>
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={max}
          step={1}
          value={current}
          onChange={(e) => {
            const step = Number(e.target.value);
            onChange(step >= max ? null : step);
          }}
        />
        <span className="field-help">
          Drag left to rewind and see what each algorithm had explored at that moment.
        </span>
      </div>
    </section>
  );
}
