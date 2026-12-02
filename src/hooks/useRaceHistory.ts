"use client";

import { useCallback, useEffect, useState } from "react";
import { AlgorithmName } from "@/core/types";
import type { Race } from "@/engine/race";

const KEY = "maze-battle:history:v1";
export const HISTORY_LIMIT = 5;

export interface HistoryEntry {
  id: string;
  /** ISO timestamp of when the race finished. */
  at: string;
  diagonal: boolean;
  /** Title of the "Try this" experiment, if one was loaded. */
  experiment: string | null;
  results: Array<{
    name: AlgorithmName;
    place: number;
    found: boolean;
    cost: number | null;
    steps: number | null;
    explored: number;
  }>;
}

function isEntry(value: unknown): value is HistoryEntry {
  const e = value as HistoryEntry;
  return !!e && typeof e.id === "string" && typeof e.at === "string" && Array.isArray(e.results);
}

function load(): HistoryEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isEntry).slice(0, HISTORY_LIMIT) : [];
  } catch {
    return [];
  }
}

function save(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    /* storage full or blocked: history just won't persist */
  }
}

/** The latest finished races, newest first, kept in localStorage. */
export function useRaceHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  // Read after mount so server and client render the same markup.
  useEffect(() => setEntries(load()), []);

  const record = useCallback((race: Race, diagonal: boolean, experiment: string | null) => {
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      at: new Date().toISOString(),
      diagonal,
      experiment,
      results: race.podium.map((r) => ({
        name: r.name,
        place: r.finishOrder,
        found: !!r.result?.found,
        cost: r.result?.found ? r.result.cost : null,
        steps: r.result?.found ? r.result.path.length - 1 : null,
        explored: r.explored,
      })),
    };
    setEntries((prev) => {
      const next = [entry, ...prev].slice(0, HISTORY_LIMIT);
      save(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    save([]);
    setEntries([]);
  }, []);

  return { entries, record, clear };
}
