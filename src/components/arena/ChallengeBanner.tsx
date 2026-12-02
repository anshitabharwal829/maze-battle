"use client";

import { useState } from "react";
import { Grid } from "@/core/types";
import { Challenge } from "@/lib/challenges";

interface Props {
  challenge: Challenge;
  grid: Grid;
  onPass: (id: string) => void;
}

/** Shows the goal, a hint, and a button that tests the student's maze. */
export function ChallengeBanner({ challenge, grid, onPass }: Props) {
  const [result, setResult] = useState<{ passed: boolean; detail: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  const check = () => {
    const r = challenge.evaluate(grid);
    setResult(r);
    if (r.passed) onPass(challenge.id);
  };

  return (
    <div className="callout">
      <strong>Challenge: {challenge.title}</strong>
      <p>{challenge.goal}</p>
      <div className="row" style={{ marginTop: "var(--s-2)" }}>
        <button className="primary" onClick={check}>
          Check my maze
        </button>
        <button onClick={() => setShowHint((v) => !v)} aria-expanded={showHint}>
          {showHint ? "Hide hint" : "Show hint"}
        </button>
      </div>
      {showHint && <p style={{ marginTop: "var(--s-2)" }}>{challenge.hint}</p>}
      <p role="status" style={{ marginTop: "var(--s-2)" }}>
        {result && (
          <>
            <b>{result.passed ? "Challenge complete! " : "Not yet. "}</b>
            {result.detail}
          </>
        )}
      </p>
    </div>
  );
}
