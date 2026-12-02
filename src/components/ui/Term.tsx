import { useId, type ReactNode } from "react";
import { GLOSSARY, type GlossaryTerm } from "@/lib/glossary";

/** A word with a hover and keyboard-focus tooltip from the glossary. */
export function Term({ term, children }: { term: GlossaryTerm; children?: ReactNode }) {
  const id = useId();
  return (
    <span className="term" tabIndex={0} aria-describedby={id}>
      {children ?? term}
      <span className="tip" role="tooltip" id={id}>
        {GLOSSARY[term]}
      </span>
    </span>
  );
}
