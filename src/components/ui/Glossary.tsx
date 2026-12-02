import { GLOSSARY, type GlossaryTerm } from "@/lib/glossary";
import { Section } from "./Section";

export function Glossary() {
  return (
    <Section title="Glossary" help="Words you will see in the race.">
      <dl className="glossary">
        {(Object.keys(GLOSSARY) as GlossaryTerm[]).map((term) => (
          <div key={term}>
            <dt>{term[0].toUpperCase() + term.slice(1)}</dt>
            <dd>{GLOSSARY[term]}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
