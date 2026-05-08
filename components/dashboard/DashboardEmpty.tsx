type Props = {
  message?: string;
};

export const DashboardEmpty = ({ message }: Props) => {
  return (
    <div className="ace-card flex flex-col items-center justify-center gap-3 p-10 text-center">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ace-surface-mid text-xl font-bold text-ace-primary">
        +
      </span>
      <h3 className="font-display text-lg font-bold text-ace-ink">
        No evaluatees yet
      </h3>
      <p className="max-w-sm text-sm text-ace-muted">
        {message ??
          "Connect your Airtable Evaluatees table to see your team here. Make sure AIRTABLE_PAT and AIRTABLE_BASE_ID are set in .env."}
      </p>
    </div>
  );
};
