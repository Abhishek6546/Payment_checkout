export function ChartPanel({ children, title, wide = false }) {
  return (
    <article className={`chart-panel ${wide ? "chart-wide" : ""}`}>
      <h3>{title}</h3>
      {children}
    </article>
  );
}

export function StatusBreakdown({ items, total }) {
  return (
    <div className="status-breakdown">
      {items.map((item) => {
        const percentage = total ? Math.round((item.value / total) * 100) : 0;

        return (
          <div key={item.label} className="status-row">
            <div>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
            <div className="bar-track">
              <span style={{ width: `${percentage}%`, background: item.color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function VolumeChart({ items }) {
  const safeItems = items.length ? items : [{ label: "No data", value: 0 }];
  const maxValue = Math.max(...safeItems.map((item) => item.value), 1);
  const points = safeItems.map((item, index) => {
    const x = safeItems.length === 1 ? 320 : (index / (safeItems.length - 1)) * 600 + 20;
    const y = 180 - (item.value / maxValue) * 145;
    return { ...item, x, y };
  });
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `20,190 ${line} 620,190`;

  return (
    <div className="volume-chart">
      <svg viewBox="0 0 640 220" role="img" aria-label="Volume over time chart">
        <defs>
          <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <polygon className="chart-area" points={area} />
        <polyline className="chart-line" points={line} />
        {points.map((point) => (
          <circle key={`${point.label}-${point.x}`} cx={point.x} cy={point.y} r="5" />
        ))}
      </svg>
      <div className="chart-labels">
        {points.map((point) => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}

export function DonutChart({ items }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let running = 0;
  const gradient =
    total === 0
      ? "#e6eaf0 0deg 360deg"
      : items
          .map((item) => {
            const start = (running / total) * 360;
            running += item.value;
            const end = (running / total) * 360;
            return `${item.color} ${start}deg ${end}deg`;
          })
          .join(", ");

  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background: `conic-gradient(${gradient})` }}>
        <strong>{total}</strong>
      </div>
      <div className="legend">
        {(items.length ? items : [{ label: "No data", value: 0, color: "#9aa4b2" }]).map((item) => (
          <span key={item.label}>
            <i style={{ background: item.color }} />
            {item.label} <b>{item.value}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
