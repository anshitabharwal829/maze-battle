import { AlgorithmName } from "@/core/types";
import { Race } from "@/engine/race";
import { judgePrediction } from "@/lib/predict";

export function PredictionResult({ race, prediction }: { race: Race; prediction: AlgorithmName }) {
  const outcome = judgePrediction(race.runners, prediction);
  if (!outcome) return null;
  return (
    <section className="card" aria-live="polite">
      <h3>Your prediction: {outcome.correct ? "correct" : "not quite"}</h3>
      <p className={outcome.correct ? "prediction good" : "prediction warn"}>{outcome.text}</p>
    </section>
  );
}
