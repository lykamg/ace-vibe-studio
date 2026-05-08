type Props = {
  evaluateeIdentifier: string;
  linkFieldName: string;
  rowsScanned: number;
  rowsMatched: number;
};

export const WorkspaceLinkDiagnostics = ({
  evaluateeIdentifier,
  linkFieldName,
  rowsScanned,
  rowsMatched,
}: Props) => {
  return (
    <aside className="mb-6 rounded-xl border border-dashed border-ace-primary/50 bg-ace-primary-soft/40 p-4 text-xs text-ace-muted">
      <p className="font-display font-bold text-ace-ink">
        Evaluatee link verification (debug)
      </p>
      <p className="mt-2">
        We list every row in the Evaluations table and match those whose{" "}
        <span className="font-mono text-ace-ink">{linkFieldName}</span> array
        contains the evaluatee record id below. Set{" "}
        <span className="font-mono">SHOW_EVAL_DIAGNOSTICS=false</span> in{" "}
        <span className="font-mono">.env</span> to hide this box.
      </p>
      <dl className="mt-3 grid gap-1 font-mono text-[11px] text-ace-ink">
        <div>
          <dt className="inline text-ace-muted">Evaluatee record id:</dt>{" "}
          <dd className="inline">{evaluateeIdentifier}</dd>
        </div>
        <div>
          <dt className="inline text-ace-muted">Rows scanned:</dt>{" "}
          <dd className="inline">{rowsScanned}</dd>
        </div>
        <div>
          <dt className="inline text-ace-muted">Rows matched:</dt>{" "}
          <dd className="inline">{rowsMatched}</dd>
        </div>
      </dl>
      <p className="mt-3 text-ace-muted">
        Rows matched is 0 with rows scanned &gt; 0? Open one of those evaluation
        rows and confirm its{" "}
        <span className="font-mono text-ace-ink">{linkFieldName}</span> column
        actually points to this evaluatee. If the column is named differently in
        your base, set{" "}
        <span className="font-mono">AIRTABLE_EVALUATEE_LINK_FIELD</span> to the
        exact name.
      </p>
    </aside>
  );
};
