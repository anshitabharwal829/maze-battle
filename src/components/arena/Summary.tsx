import { HeuristicName } from "@/core/types";
import { Race } from "@/engine/race";
import { summarize } from "@/lib/explain";

/** Plain-English "What happened" after a race. */
export function Summary({ race, heuristic }: { race: Race; heuristic: HeuristicName }) {
  const lines = summarize(race.runners, heuristic);
  return (
    <section className="card summary" aria-live="polite">
      <h3>What happened</h3>
      <ul>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}
