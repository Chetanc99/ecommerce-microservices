import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminProductStats } from '../../api/admin.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminStatCard from '../../components/admin/AdminStatCard.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Spinner from '../../components/Spinner.jsx';

export default function AdminCategoriesPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await getAdminProductStats());
    } catch (exception) {
      setError(exception);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <AdminPageHeader
        title="Categories"
        subtitle="Categories are derived from catalog products; adding a product creates a category automatically."
      >
        <Link to="/admin/products/new" className="btn btn--primary">+ Add product</Link>
      </AdminPageHeader>

      <ErrorAlert error={error} title="Categories unavailable" />

      {loading ? (
        <Spinner label="Loading categories…" />
      ) : (
        <>
          <section className="admin-stat-grid admin-stat-grid--compact">
            <AdminStatCard label="Categories" value={stats?.totalCategories ?? 0} />
            <AdminStatCard label="Products" value={stats?.totalProducts ?? 0} />
            <AdminStatCard label="Brands" value={stats?.brands?.length ?? 0} />
            <AdminStatCard label="Out of stock" value={stats?.outOfStockProducts ?? 0} tone="danger" />
          </section>

          {stats?.categories?.length ? (
            <section className="admin-category-grid">
              {stats.categories.map((category) => (
                <article className="admin-category-card" key={category.name}>
                  <span className="admin-category-card__mark" aria-hidden="true">
                    {category.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <h2>{category.name}</h2>
                    <p className="muted">{category.count} product{category.count === 1 ? '' : 's'}</p>
                  </div>
                  <div className="admin-category-card__actions">
                    <Link
                      to={`/admin/products?category=${encodeURIComponent(category.name)}`}
                      className="btn btn--ghost btn--sm"
                    >
                      Manage
                    </Link>
                    <Link
                      to={`/admin/products/new?category=${encodeURIComponent(category.name)}`}
                      className="btn btn--primary btn--sm"
                    >
                      Add
                    </Link>
                  </div>
                </article>
              ))}
            </section>
          ) : (
            !error && <EmptyState title="No categories yet" message="Create the first product to establish a category." />
          )}

          {stats?.brands?.length > 0 && (
            <section className="admin-panel">
              <div className="admin-panel__heading">
                <div>
                  <h2>Brands in catalog</h2>
                  <p className="muted">Filter products by brand from the product list.</p>
                </div>
              </div>
              <div className="admin-tag-list">
                {stats.brands.map((brand) => (
                  <Link
                    key={brand.name}
                    to={`/admin/products?brand=${encodeURIComponent(brand.name)}`}
                    className="admin-tag"
                  >
                    {brand.name} <span>{brand.count}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="admin-note">
            Category management is product-driven in the existing schema. There is no separate category table or
            category delete endpoint, so categories disappear only when their last product is removed.
          </div>
        </>
      )}
    </div>
  );
}
