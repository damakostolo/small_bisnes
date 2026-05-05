export default function MiniChart({ data = [], labelKey = 'date', valueKey = 'count' }) {
  const max = Math.max(1, ...data.map((item) => Number(item[valueKey] || 0)));

  return (
    <div className="chart" aria-label="Графік динаміки">
      {data.length === 0 && <div className="muted">Немає даних для графіка</div>}
      {data.map((item) => (
        <div className="chart-col" key={item[labelKey]}>
          <div className="chart-bar" style={{ height: `${Math.max(8, (Number(item[valueKey]) / max) * 120)}px` }}>
            <span>{item[valueKey]}</span>
          </div>
          <small>{String(item[labelKey]).slice(5)}</small>
        </div>
      ))}
    </div>
  );
}
