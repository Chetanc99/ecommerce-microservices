export default function AdminPageHeader({ title, subtitle, children }) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-eyebrow">ShopNexa administration</p>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {children && <div className="admin-page-heading__actions">{children}</div>}
    </div>
  );
}
