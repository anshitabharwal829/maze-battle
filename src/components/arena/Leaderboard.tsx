"use client";

import { ALGORITHM_LABELS } from "@/core/algorithms";
import type { AlgorithmName } from "@/core/types";
import type { Leaderboard as Stats } from "@/hooks/useLeaderboard";
import { formatCost } from "@/lib/format";
import type { PlayScores } from "@/hooks/usePlayScores";
import { Confetti } from "@/components/ui/Confetti";

interface Props {
  stats: Stats;
  play: PlayScores;
  playerName?: string;
  onClear: () => void;
}

const ALGO_COLORS: Record<AlgorithmName, string> = {
  bfs: "#378ADD",
  dfs: "#E24B4A",
  dijkstra: "#1D9E75",
  astar: "#C77A0A",
  greedy: "#7F77DD",
};

const MEDALS = ["🥇", "🥈", "🥉"];

/** Ranking of every algorithm by average cells explored (fewer is better). */
export function Leaderboard({ stats, play, playerName = "You", onClear }: Props) {
  const rows = (Object.keys(stats) as AlgorithmName[])
    .map((name) => ({ name, s: stats[name]! }))
    .filter((r) => r.s.races > 0)
    .map((r) => ({ ...r, avg: r.s.explored / r.s.races }))
    .sort((a, b) => a.avg - b.avg);
  const hasAnything = rows.length > 0 || play.games > 0;
  const winRate = play.games ? Math.round((play.wins / play.games) * 100) : 0;
  const worst = Math.max(1, ...rows.map((r) => r.avg));

  return (
    <section className="card lb" aria-labelledby="leaderboard-title">
      <Confetti />
      <div className="card-head">
        <h3 id="leaderboard-title">🏆 Leaderboard</h3>
        {hasAnything && <button onClick={onClear}>Clear stats</button>}
      </div>

      <h4 className="lb-sub">🎮 {playerName} vs A*</h4>
      {play.games === 0 ? (
        <p className="hint">No games yet. Play against A* and your score will show up here.</p>
      ) : (
        <div className="lb-play">
          <div className="lb-stat" style={{ borderColor: "#4B43C4" }}>
            <b>{play.games}</b>
            <span>Games played</span>
          </div>
          <div className="lb-stat" style={{ borderColor: "#1D9E75" }}>
            <b>{play.wins}</b>
            <span>{playerName} won</span>
          </div>
          <div className="lb-stat" style={{ borderColor: "#C77A0A" }}>
            <b>{play.games - play.wins}</b>
            <span>A* won</span>
          </div>
          <div className="lb-stat" style={{ borderColor: "#378ADD" }}>
            <b>{winRate}%</b>
            <span>Win rate</span>
          </div>
          <div className="lb-stat" style={{ borderColor: "#7F77DD" }}>
            <b>{play.perfect}</b>
            <span>Cheapest path found</span>
          </div>
          <div className="lb-stat" style={{ borderColor: "#E24B4A" }}>
            <b>{play.bestStreak}</b>
            <span>Best win streak</span>
          </div>
        </div>
      )}

      <h4 className="lb-sub">🏁 Algorithm races</h4>
      {rows.length === 0 ? (
        <p className="hint">No races yet. Run a race and the winners will show up here.</p>
      ) : (
        <>
          <div className="table-wrap">
            <table className="table lb-table">
              <caption className="visually-hidden">
                Algorithms ranked by average cells explored, fewest first
              </caption>
              <thead>
                <tr>
                  <th scope="col">Rank</th>
                  <th scope="col">Algorithm</th>
                  <th scope="col">Races</th>
                  <th scope="col">Avg cells explored (less is better)</th>
                  <th scope="col">Avg path cost</th>
                  <th scope="col">Times fewest</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ name, s, avg }, i) => (
                  <tr key={name} className={i === 0 ? "lb-first" : undefined}>
                    <td className="lb-rank">{MEDALS[i] ?? `#${i + 1}`}</td>
                    <th scope="row">
                      <span className="lb-dot" style={{ background: ALGO_COLORS[name] }} />
                      {ALGORITHM_LABELS[name]}
                    </th>
                    <td>{s.races}</td>
                    <td>
                      <div className="lb-bar-row">
                        <div className="lb-bar">
                          <span style={{ width: `${(avg / worst) * 100}%`, background: ALGO_COLORS[name] }} />
                        </div>
                        <b>{avg.toFixed(1)}</b>
                      </div>
                    </td>
                    <td>{s.found > 0 ? formatCost(s.cost / s.found) : "none"}</td>
                    <td>{s.fewest}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">
            Averages over every race you have run in this browser. Shorter bars mean the algorithm
            looked at fewer cells.
          </p>
        </>
      )}
    </section>
  );
}
