export default function AdminBarChart({ data = [], valueFormatter = (value) => value, emptyLabel = 'No data yet' }) {
  if (!data.length) {
    return <p className="muted">{emptyLabel}</p>;
  }

  const max = Math.max(...data.map((point) => Number(point.value) || 0), 1);

  return (
    <div className="admin-chart" role="img" aria-label="Bar chart">
      <div className="admin-chart__plot">
        {data.map((point) => {
          const value = Number(point.value) || 0;
          const height = Math.max(value > 0 ? 5 : 1, Math.round((value / max) * 100));

          return (
            <div className="admin-chart__column" key={point.label} title={`${point.label}: ${valueFormatter(value)}`}>
              <div className="admin-chart__bar-wrap">
                <div
                  className="admin-chart__bar"
                  style={{ height: `${height}%` }}
                  aria-label={`${point.label}: ${valueFormatter(value)}`}
                />
              </div>
              <span className="admin-chart__label">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
