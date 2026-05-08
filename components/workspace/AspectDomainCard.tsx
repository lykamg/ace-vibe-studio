"use client";

import { AspectRow } from "@/components/workspace/AspectRow";
import type { AceDomain } from "@/lib/ace/aspects";

type Props = {
  domain: AceDomain;
};

const domainAccent: Record<AceDomain["key"], string> = {
  aptitude: "text-ace-primary",
  character: "text-ace-accent",
  effectiveness: "text-emerald-700",
};

export const AspectDomainCard = ({ domain }: Props) => {
  return (
    <section
      className={`ace-card border-l-4 p-4 ${domain.accentClass}`}
      aria-labelledby={`domain-${domain.key}`}
    >
      <header className="mb-3 flex items-center justify-between">
        <div>
          <h3
            id={`domain-${domain.key}`}
            className={`font-display text-lg font-bold ${domainAccent[domain.key]}`}
          >
            {domain.label}
          </h3>
          <p className="text-xs text-ace-muted">{domain.tagline}</p>
        </div>
      </header>
      <div className="flex flex-col gap-2.5">
        {domain.aspects.map((aspect) => (
          <AspectRow key={aspect.key} aspect={aspect} />
        ))}
      </div>
    </section>
  );
};
