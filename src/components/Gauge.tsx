type GaugeProps = {
  title: string;
  value: number;
  target: number;
  primary?: boolean;
  compact?: boolean;
};

export function Gauge({ title, value, target, primary = false, compact = false }: GaugeProps) {
  const percent = target > 0 ? Math.min(140, Math.round((value / target) * 100)) : 0;
  const displayPercent = Math.min(100, percent);

  return (
    <article className={`gauge-card ${primary ? "primary" : ""} ${compact ? "compact" : ""}`}>
      <div
        className="gauge-ring"
        style={{
          background: `conic-gradient(var(--accent) ${displayPercent * 3.6}deg, var(--ring) 0deg)`,
        }}
      >
        <div className="gauge-inner">
          <span>{title}</span>
          <strong>{Math.round(value)}</strong>
          <small>de {Math.round(target)} kcal</small>
        </div>
      </div>
      <p>{percent}%</p>
    </article>
  );
}
