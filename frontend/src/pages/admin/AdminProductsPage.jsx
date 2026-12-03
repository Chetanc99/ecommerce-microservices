import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  getAdminProductStats,
  listAdminProducts
} from '../../api/admin.js';
import { deleteProduct } from '../../api/products.js';
import { useToast } from '../../context/ToastContext.jsx';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminStatCard from '../../components/admin/AdminStatCard.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Pagination from '../../components/Pagination.jsx';
import Spinner from '../../components/Spinner.jsx';
import { formatMoney } from '../../utils/format.js';

const PAGE_SIZE = 12;

function stockLabel(quantity) {
  if (quantity <= 0) return { label: 'Out of stock', tone: 'danger' };
  if (quantity <= 5) return { label: 'Low stock', tone: 'warning' };
  return { label: 'In stock', tone: 'success' };
}

export default function AdminProductsPage() {
  const { push } = useToast();
  const [searchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || '';
  const initialBrand = searchParams.get('brand') || '';
  const initialStock = searchParams.get('lowStock') === 'true'
    ? 'low'
    : searchParams.get('outOfStock') === 'true'
      ? 'out'
      : '';

  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({
    query: '',
    category: initialCategory,
    brand: initialBrand,
    stock: initialStock
  });
  const [searchInput, setSearchInput] = useState('');
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      setStats(await getAdminProductStats());
    } catch (exception) {
      setError(exception);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setData(await listAdminProducts({
        query: filters.query || undefined,
        category: filters.category || undefined,
        brand: filters.brand || undefined,
        lowStock: filters.stock === 'low' ? true : undefined,
        outOfStock: filters.stock === 'out' ? true : undefined,
        page,
        size: PAGE_SIZE
      }));
    } catch (exception) {
      setError(exception);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categoryOptions = useMemo(
    () => (stats?.categories || []).map((item) => item.name),
    [stats]
  );
  const brandOptions = useMemo(
    () => (stats?.brands || []).map((item) => item.name),
    [stats]
  );

  const updateFilter = (field, value) => {
    setPage(0);
    setFilters((current) => ({ ...current, [field]: value }));
  };

  const applySearch = (event) => {
    event.preventDefault();
    updateFilter('query', searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput('');
    setPage(0);
    setFilters({ query: '', category: '', brand: '', stock: '' });
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete “${product.name}”? This permanently removes the catalog item.`)) {
      return;
    }

    try {
      await deleteProduct(product.id);
      push('Product deleted', 'success');
      await Promise.all([loadProducts(), loadStats()]);
    } catch (exception) {
      setError(exception);
    }
  };

  return (
    <div>
      <AdminPageHeader title="Products" subtitle="Manage catalog items, pricing, inventory, brands, and images.">
        <Link to="/admin/products/new" className="btn btn--primary">+ Add product</Link>
      </AdminPageHeader>

      <ErrorAlert error={error} title="Product operation failed" />

      <section className="admin-stat-grid admin-stat-grid--compact">
        <AdminStatCard label="Catalog size" value={statsLoading ? '…' : stats?.totalProducts ?? '—'} />
        <AdminStatCard label="Low stock" value={statsLoading ? '…' : stats?.lowStockProducts ?? '—'} tone="warning" />
        <AdminStatCard label="Out of stock" value={statsLoading ? '…' : stats?.outOfStockProducts ?? '—'} tone="danger" />
        <AdminStatCard label="Categories" value={statsLoading ? '…' : stats?.totalCategories ?? '—'} />
      </section>

      <section className="admin-panel admin-panel--filters">
        <form className="admin-filter-form" onSubmit={applySearch}>
          <label>
            Search
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, brand, or ID"
            />
          </label>

          <label>
            Category
            <select value={filters.category} onChange={(event) => updateFilter('category', event.target.value)}>
              <option value="">All categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>

          <label>
            Brand
            <select value={filters.brand} onChange={(event) => updateFilter('brand', event.target.value)}>
              <option value="">All brands</option>
              {brandOptions.map((brand) => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </label>

          <label>
            Stock
            <select value={filters.stock} onChange={(event) => updateFilter('stock', event.target.value)}>
              <option value="">All stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
          </label>

          <div className="admin-filter-form__actions">
            <button type="submit" className="btn btn--primary btn--sm">Apply</button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>Reset</button>
          </div>
        </form>
      </section>

      {loading ? (
        <Spinner label="Loading products…" />
      ) : data?.content?.length ? (
        <>
          <div className="table-wrap">
            <table className="table admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Availability</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {data.content.map((product) => {
                  const stock = stockLabel(product.quantity);
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="admin-product-cell">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt="" loading="lazy" />
                          ) : (
                            <span className="admin-product-cell__placeholder">
                              {product.name?.charAt(0)?.toUpperCase() || 'P'}
                            </span>
                          )}
                          <span>
                            <Link to={`/admin/products/${product.id}/edit`}>{product.name}</Link>
                            <small>#{product.id}</small>
                          </span>
                        </div>
                      </td>
                      <td>{product.category}</td>
                      <td>{product.brand || '—'}</td>
                      <td>{formatMoney(product.price)}</td>
                      <td>{product.quantity}</td>
                      <td><span className={`status status--${stock.tone}`}>{stock.label}</span></td>
                      <td className="table__actions">
                        <Link to={`/admin/products/${product.id}/edit`} className="btn btn--ghost btn--sm">Edit</Link>
                        <button type="button" className="btn btn--danger btn--sm" onClick={() => handleDelete(product)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      ) : (
        !error && <EmptyState title="No products found" message="Try different filters or create a new catalog item." />
      )}
    </div>
  );
}
