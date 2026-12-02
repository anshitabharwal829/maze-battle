"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "maze-battle:play-scores:v1";

export interface PlayScores {
  games: number;
  /** Games where you reached the exit before A*. */
  wins: number;
  /** Games where your path cost the same as A*'s (the cheapest possible). */
  perfect: number;
  /** Total extra cost you paid over A*, across all games. */
  extraCost: number;
  streak: number;
  bestStreak: number;
}

const EMPTY: PlayScores = { games: 0, wins: 0, perfect: 0, extraCost: 0, streak: 0, bestStreak: 0 };

function load(): PlayScores {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return parsed && typeof parsed === "object" ? { ...EMPTY, ...parsed } : EMPTY;
  } catch {
    return EMPTY;
  }
}

/** Your results in "You vs A*", kept in localStorage. */
export function usePlayScores() {
  const [scores, setScores] = useState<PlayScores>(EMPTY);

  useEffect(() => setScores(load()), []);

  const record = useCallback((won: boolean, cost: number, optimalCost: number) => {
    setScores((prev) => {
      const streak = won ? prev.streak + 1 : 0;
      const next: PlayScores = {
        games: prev.games + 1,
        wins: prev.wins + (won ? 1 : 0),
        perfect: prev.perfect + (cost <= optimalCost + 1e-9 ? 1 : 0),
        extraCost: prev.extraCost + Math.max(0, cost - optimalCost),
        streak,
        bestStreak: Math.max(prev.bestStreak, streak),
      };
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
    setScores(EMPTY);
  }, []);

  return { scores, record, clear };
}
