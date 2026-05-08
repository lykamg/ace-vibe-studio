"use client";

import { COMPLIANCE_NOTICE } from "@/lib/compliance";

type Props = {
  className?: string;
};

export const ComplianceInline = ({ className }: Props) => {
  return (
    <p
      className={
        "text-[11px] font-semibold uppercase tracking-wider text-ace-accent " +
        (className ?? "")
      }
    >
      {COMPLIANCE_NOTICE}
    </p>
  );
};
