type Props = {
  command: string;
  label?: string;
  accentVar?: string;
};

export function SectionSeparator({ command, label, accentVar }: Props) {
  return (
    <div
      className="flex items-center gap-3 py-4"
      role="separator"
      aria-hidden="true"
      style={accentVar ? ({ '--sep-accent': accentVar } as React.CSSProperties) : undefined}
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-border opacity-60" />
      <span className="flex items-center gap-2 rounded-full border border-border/60 bg-bg-raised/60 px-3 py-1 font-mono text-[11px] tracking-wide text-text-faint backdrop-blur">
        <span className="text-green">$</span>
        <span className="text-text-muted">{command}</span>
        {label && (
          <>
            <span className="text-border">·</span>
            <span className="text-[11px] tracking-widest" style={{ color: 'var(--sep-accent, var(--text-faint))' }}>
              {label}
            </span>
          </>
        )}
        <span className="ml-1 inline-block h-3 w-px bg-green/70 animate-pulse" />
      </span>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-border to-border opacity-60" />
    </div>
  );
}
