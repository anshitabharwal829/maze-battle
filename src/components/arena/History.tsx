"use client";

import { ALGORITHM_LABELS } from "@/core/algorithms";
import type { HistoryEntry } from "@/hooks/useRaceHistory";
import { formatCost } from "@/lib/format";

interface Props {
  entries: HistoryEntry[];
  onClear: () => void;
}

const time = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

/** The last few finished races, newest first. */
export function History({ entries, onClear }: Props) {
  return (
    <section className="card" aria-labelledby="history-title">
      <div className="card-head">
        <h3 id="history-title">Recent races</h3>
        {entries.length > 0 && <button onClick={onClear}>Clear history</button>}
      </div>
      {entries.length === 0 && <p className="hint">Finished races will be listed here.</p>}
      <ol className="history">
        {entries.map((e) => {
          const winner = e.results[0];
          const costs = e.results.filter((r) => r.cost !== null).map((r) => r.cost as number);
          const best = costs.length ? Math.min(...costs) : null;
          return (
            <li key={e.id}>
              <div className="history-meta">
                <span>{time(e.at)}</span>
                {e.experiment && <span className="tag good">{e.experiment}</span>}
                {e.diagonal && <span className="tag">diagonal</span>}
              </div>
              <div>
                {e.results.map((r) => ALGORITHM_LABELS[r.name]).join(" · ")}
              </div>
              <div className="history-meta">
                <span>
                  First: {ALGORITHM_LABELS[winner.name]} ({winner.explored} cells)
                </span>
                <span>Cheapest path: {best === null ? "none found" : formatCost(best)}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
