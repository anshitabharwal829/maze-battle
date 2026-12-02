"use client";

import { ALGORITHM_LABELS } from "@/core/algorithms";
import { Runner } from "@/engine/runner";

/** Horizontal bars showing how many cells each algorithm has explored. */
export function StatsChart({ runners }: { runners: Runner[] }) {
  const max = Math.max(1, ...runners.map((r) => r.explored));

  return (
    <section className="card">
      <h3>Cells explored</h3>
      <div className="chart">
        {runners.map((runner) => (
          <div className="bar-row" key={runner.name}>
            <span className="bar-name">{ALGORITHM_LABELS[runner.name]}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${(runner.explored / max) * 100}%` }} />
            </div>
            <span className="bar-num">{runner.explored}</span>
          </div>
        ))}
      </div>
    </section>
  );
}