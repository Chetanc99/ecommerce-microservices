import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  getAdminPaymentStats,
  listAdminPayments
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
const STATUS_OPTIONS = ['CREATED', 'PENDING', 'SUCCESS', 'FAILED'];

export default function AdminPaymentsPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('query') || '';

  const [filters, setFilters] = useState({ query: initialQuery, status: '', from: '', to: '' });
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      setStats(await getAdminPaymentStats());
    } catch (exception) {
      setError(exception);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setData(await listAdminPayments({
        query: filters.query || undefined,
        status: filters.status || undefined,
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
    loadPayments();
  }, [loadPayments]);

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
    setFilters({ query: '', status: '', from: '', to: '' });
  };

  return (
    <div>
      <AdminPageHeader
        title="Payments"
        subtitle="Read-only Razorpay payment records. Payment success remains driven by verified gateway confirmation."
      />

      <ErrorAlert error={error} title="Payments unavailable" />

      <section className="admin-stat-grid admin-stat-grid--compact">
        <AdminStatCard label="Total payments" value={statsLoading ? '…' : stats?.totalPayments ?? '—'} />
        <AdminStatCard
          label="Successful revenue"
          value={statsLoading ? '…' : formatMoney(stats?.successfulRevenue ?? 0)}
          tone="success"
        />
        <AdminStatCard label="Successful" value={statsLoading ? '…' : stats?.successfulPayments ?? '—'} tone="success" />
        <AdminStatCard label="Pending" value={statsLoading ? '…' : stats?.pendingPayments ?? '—'} tone="warning" />
        <AdminStatCard label="Failed" value={statsLoading ? '…' : stats?.failedPayments ?? '—'} tone="danger" />
      </section>

      <section className="admin-panel admin-panel--filters">
        <form className="admin-filter-form" onSubmit={applySearch}>
          <label>
            Search
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Payment, order, email, or Razorpay ID"
            />
          </label>

          <label>
            Status
            <select value={filters.status} onChange={(event) => updateFilter('status', event.target.value)}>
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>{status}</option>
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
        <Spinner label="Loading payments…" />
      ) : data?.content?.length ? (
        <>
          <div className="table-wrap">
            <table className="table admin-table">
              <thead>
                <tr>
                  <th>Payment</th>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Created</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {data.content.map((payment) => (
                  <tr key={payment.id}>
                    <td>#{payment.id}</td>
                    <td><Link to={`/admin/orders/${payment.orderId}`}>#{payment.orderId}</Link></td>
                    <td>
                      {payment.userEmail}
                      <div className="admin-table-subtext">User #{payment.userId}</div>
                    </td>
                    <td>Razorpay <div className="admin-table-subtext">Method not recorded</div></td>
                    <td>{formatMoney(payment.amount, payment.currency || 'INR')}</td>
                    <td>{formatDate(payment.createdAt)}</td>
                    <td><StatusBadge status={payment.status} /></td>
                    <td className="table__actions">
                      <Link to={`/admin/payments/${payment.id}`} className="btn btn--ghost btn--sm">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      ) : (
        !error && <EmptyState title="No payments found" message="Payments appear after customers start a Razorpay checkout." />
      )}

      <div className="admin-note">
        Refunds are not exposed by the current payment service or Razorpay integration, so no refund action is shown.
        Admins cannot mark a payment successful manually.
      </div>
    </div>
  );
}
