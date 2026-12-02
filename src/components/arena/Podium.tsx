"use client";

import { ALGORITHM_LABELS } from "@/core/algorithms";
import { Race } from "@/engine/race";
import { formatCost } from "@/lib/format";

export function Podium({ race }: { race: Race }) {
  const best = race.bestCost;

  return (
    <section className="card">
      <h3>Results</h3>
      <ol className="podium">
        {race.podium.map((runner) => {
          const result = runner.result;
          const found = Boolean(result?.found);
          const shortest = found && Math.abs((result?.cost ?? Infinity) - best) < 1e-9;
          return (
            <li key={runner.name}>
              <strong>{ALGORITHM_LABELS[runner.name]}</strong>
              <span>
                {found
                  ? `${(result?.path.length ?? 1) - 1} steps · cost ${formatCost(result?.cost ?? Infinity)}`
                  : "no path"}
              </span>
              <span>explored {runner.explored}</span>
              {found && (
                <span className={shortest ? "tag good" : "tag warn"}>
                  {shortest ? "shortest" : "not shortest"}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="hint">
        Finishing first is not the same as finding the best path. Compare the cost and the tag.
      </p>
    </section>
  );
}