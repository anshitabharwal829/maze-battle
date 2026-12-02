"use client";

import { CHALLENGES } from "@/lib/challenges";

interface Props {
  activeId: string | null;
  done: string[];
  onSelect: (id: string) => void;
}

export function Challenges({ activeId, done, onSelect }: Props) {
  return (
    <div className="row" style={{ flexDirection: "column" }} role="group" aria-label="Challenges">
      {CHALLENGES.map((c) => (
        <button
          key={c.id}
          className="experiment"
          aria-pressed={activeId === c.id}
          onClick={() => onSelect(c.id)}
        >
          <strong>
            {done.includes(c.id) ? "✓ " : ""}
            {c.title}
          </strong>
          <span>{done.includes(c.id) ? "Completed" : c.goal}</span>
        </button>
      ))}
    </div>
  );
}
