"use client";

import { ALGORITHM_LABELS } from "@/core/algorithms";
import type { AlgorithmName } from "@/core/types";
import type { Leaderboard as Stats } from "@/hooks/useLeaderboard";
import { formatCost } from "@/lib/format";

interface Props {
  stats: Stats;
  onClear: () => void;
}

/** Average results per algorithm across every race you have run. */
export function Leaderboard({ stats, onClear }: Props) {
  const rows = (Object.keys(stats) as AlgorithmName[])
    .map((name) => ({ name, s: stats[name]! }))
    .filter((r) => r.s.races > 0)
    .sort((a, b) => a.s.explored / a.s.races - b.s.explored / b.s.races);

  if (rows.length === 0) return null;

  return (
    <section className="card" aria-labelledby="leaderboard-title">
      <div className="card-head">
        <h3 id="leaderboard-title">Leaderboard</h3>
        <button onClick={onClear}>Clear stats</button>
      </div>
      <div className="table-wrap">
        <table className="table">
          <caption className="visually-hidden">
            Average results per algorithm, best average cells explored first
          </caption>
          <thead>
            <tr>
              <th scope="col">Algorithm</th>
              <th scope="col">Races</th>
              <th scope="col">Avg cells explored</th>
              <th scope="col">Avg path cost</th>
              <th scope="col">Fewest cells</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ name, s }) => (
              <tr key={name}>
                <th scope="row">{ALGORITHM_LABELS[name]}</th>
                <td>{s.races}</td>
                <td>{(s.explored / s.races).toFixed(1)}</td>
                <td>{s.found > 0 ? formatCost(s.cost / s.found) : "none"}</td>
                <td>{s.fewest}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        Averages over every race you have run in this browser. Try different mazes to see how each
        algorithm really behaves.
      </p>
    </section>
  );
}
