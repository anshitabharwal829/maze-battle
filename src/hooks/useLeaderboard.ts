"use client";

import { useCallback, useEffect, useState } from "react";
import { AlgorithmName } from "@/core/types";
import type { Race } from "@/engine/race";

const KEY = "maze-battle:leaderboard:v1";

export interface AlgoStats {
  races: number;
  explored: number;
  found: number;
  cost: number;
  /** Times this algorithm explored the fewest cells in a race. */
  fewest: number;
}

export type Leaderboard = Partial<Record<AlgorithmName, AlgoStats>>;

function load(): Leaderboard {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/** Running totals per algorithm across every finished race, kept in localStorage. */
export function useLeaderboard() {
  const [stats, setStats] = useState<Leaderboard>({});

  useEffect(() => setStats(load()), []);

  const record = useCallback((race: Race) => {
    const fewest = Math.min(...race.runners.map((r) => r.explored));
    setStats((prev) => {
      const next: Leaderboard = { ...prev };
      for (const r of race.runners) {
        const s = { ...(next[r.name] ?? { races: 0, explored: 0, found: 0, cost: 0, fewest: 0 }) };
        s.races += 1;
        s.explored += r.explored;
        if (r.result?.found) {
          s.found += 1;
          s.cost += r.result.cost;
        }
        if (r.explored === fewest) s.fewest += 1;
        next[r.name] = s;
      }
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setStats({});
  }, []);

  return { stats, record, clear };
}
