import { useId, type ReactNode } from "react";

interface Props {
  title: string;
  help?: string;
  children: ReactNode;
}

/** A titled group of controls with one line of helper text. */
export function Section({ title, help, children }: Props) {
  const id = useId();
  return (
    <section className="section" aria-labelledby={id}>
      <h2 className="section-title" id={id}>
        {title}
      </h2>
      {help && <p className="section-help">{help}</p>}
      {children}
    </section>
  );
}
