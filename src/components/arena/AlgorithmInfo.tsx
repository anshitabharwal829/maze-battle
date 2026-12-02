import { AlgorithmName } from "@/core/types";
import { ALGORITHM_INFO } from "@/lib/explain";
import { Icon } from "@/components/ui/Icon";

/** Collapsible "How it works" note under each racer. */
export function AlgorithmInfo({ name }: { name: AlgorithmName }) {
  return (
    <details className="info">
      <summary>
        <Icon name="chevron" size={14} />
        How it works
      </summary>
      <p>{ALGORITHM_INFO[name]}</p>
    </details>
  );
}
