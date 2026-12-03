export default function AdminStatCard({ label, value, hint, tone = 'default' }) {
  return (
    <article className={`admin-stat admin-stat--${tone}`}>
      <span className="admin-stat__label">{label}</span>
      <strong className="admin-stat__value">{value}</strong>
      {hint && <span className="admin-stat__hint">{hint}</span>}
    </article>
  );
}
