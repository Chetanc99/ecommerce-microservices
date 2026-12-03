import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  getAdminOrderStats,
  listAdminOrders
} from '../../api/admin.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminStatCard from '../../components/admin/AdminStatCard.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Pagination from '../../components/Pagination.jsx';
import Spinner from '../../components/Spinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

const PAGE_SIZE = 15;

const STATUS_OPTIONS = [
  'PENDING_PAYMENT',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'PAYMENT_FAILED',
  'CANCELLED'
];

export default function AdminOrdersPage() {
  const [searchParams] = useSearchParams();
  const initialUserId = searchParams.get('userId') || '';

  const [filters, setFilters] = useState({
    query: '',
    status: '',
    from: '',
    to: '',
    userId: initialUserId
  });
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      setStats(await getAdminOrderStats());
    } catch (exception) {
      setError(exception);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setData(await listAdminOrders({
        query: filters.query || undefined,
        status: filters.status || undefined,
        userId: filters.userId || undefined,
        from: filters.from || undefined,
        to: filters.to || undefined,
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
    loadOrders();
  }, [loadOrders]);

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
    setFilters({ query: '', status: '', from: '', to: '', userId: '' });
  };

  return (
    <div>
      <AdminPageHeader title="Orders" subtitle="Search every customer order and apply valid fulfillment transitions." />

      <ErrorAlert error={error} title="Orders unavailable" />

      {filters.userId && (
        <div className="admin-filter-note">
          <span>Showing orders for customer #{filters.userId}</span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setFilters((current) => ({ ...current, userId: '' }))}
          >
            Clear customer filter
          </button>
        </div>
      )}

      <section className="admin-stat-grid admin-stat-grid--compact">
        <AdminStatCard label="Total orders" value={statsLoading ? '…' : stats?.totalOrders ?? '—'} />
        <AdminStatCard label="Pending" value={statsLoading ? '…' : stats?.pendingOrders ?? '—'} tone="warning" />
        <AdminStatCard label="Confirmed" value={statsLoading ? '…' : stats?.confirmedOrders ?? '—'} />
        <AdminStatCard label="Shipped" value={statsLoading ? '…' : stats?.shippedOrders ?? '—'} />
        <AdminStatCard label="Delivered" value={statsLoading ? '…' : stats?.deliveredOrders ?? '—'} tone="success" />
        <AdminStatCard label="Cancelled" value={statsLoading ? '…' : stats?.cancelledOrders ?? '—'} tone="muted" />
      </section>

      <section className="admin-panel admin-panel--filters">
        <form className="admin-filter-form" onSubmit={applySearch}>
          <label>
            Search
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Order ID or customer email"
            />
          </label>

          <label>
            Status
            <select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>
              ))}
            </select>
          </label>

          <label>
            From
            <input type="date" value={filters.from} onChange={(event) => updateFilter('from', event.target.value)} />
          </label>

          <label>
            To
            <input type="date" value={filters.to} onChange={(event) => updateFilter('to', event.target.value)} />
          </label>

          <div className="admin-filter-form__actions">
            <button type="submit" className="btn btn--primary btn--sm">Apply</button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>Reset</button>
          </div>
        </form>
      </section>

      {loading ? (
        <Spinner label="Loading orders…" />
      ) : data?.content?.length ? (
        <>
          <div className="table-wrap">
            <table className="table admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Placed</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {data.content.map((order) => (
                  <tr key={order.id}>
                    <td><Link to={`/admin/orders/${order.id}`}>#{order.id}</Link></td>
                    <td>
                      <Link to={`/admin/customers/${order.userId}`}>{order.userEmail}</Link>
                      <div className="admin-table-subtext">User #{order.userId}</div>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0}</td>
                    <td>{formatMoney(order.totalAmount)}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td className="table__actions">
                      <Link to={`/admin/orders/${order.id}`} className="btn btn--ghost btn--sm">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      ) : (
        !error && <EmptyState title="No orders found" message="Try different filters or wait for the first customer order." />
      )}
    </div>
  );
}
