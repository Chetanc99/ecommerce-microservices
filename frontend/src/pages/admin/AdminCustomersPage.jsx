import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminCustomerStats, listAdminCustomers } from '../../api/admin.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminStatCard from '../../components/admin/AdminStatCard.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Pagination from '../../components/Pagination.jsx';
import Spinner from '../../components/Spinner.jsx';
import { formatDate } from '../../utils/format.js';

const PAGE_SIZE = 15;

export default function AdminCustomersPage() {
  const [query, setQuery] = useState('');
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
      setStats(await getAdminCustomerStats());
    } catch (exception) {
      setError(exception);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setData(await listAdminCustomers({
        query: query || undefined,
        page,
        size: PAGE_SIZE
      }));
    } catch (exception) {
      setError(exception);
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(0);
    setQuery(searchInput.trim());
  };

  const clearSearch = () => {
    setSearchInput('');
    setPage(0);
    setQuery('');
  };

  return (
    <div>
      <AdminPageHeader
        title="Customers"
        subtitle="Registered customer accounts from the authentication service."
      />

      <ErrorAlert error={error} title="Customers unavailable" />

      <section className="admin-stat-grid admin-stat-grid--compact">
        <AdminStatCard label="Customers" value={statsLoading ? '…' : stats?.totalCustomers ?? '—'} />
        <AdminStatCard label="Admin accounts" value={statsLoading ? '…' : stats?.adminAccounts ?? '—'} />
        <AdminStatCard
          label="New this month"
          value={statsLoading ? '…' : stats?.newCustomersThisMonth ?? '—'}
          tone="success"
        />
      </section>

      <section className="admin-panel admin-panel--filters">
        <form className="admin-filter-form" onSubmit={applySearch}>
          <label>
            Search
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name or email"
            />
          </label>

          <div className="admin-filter-form__actions">
            <button type="submit" className="btn btn--primary btn--sm">Apply</button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={clearSearch}>Reset</button>
          </div>
        </form>
      </section>

      {loading ? (
        <Spinner label="Loading customers…" />
      ) : data?.content?.length ? (
        <>
          <div className="table-wrap">
            <table className="table admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {data.content.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <Link to={`/admin/customers/${customer.id}`}>{customer.name}</Link>
                      <div className="admin-table-subtext">User #{customer.id}</div>
                    </td>
                    <td>{customer.email}</td>
                    <td><span className="status status--info">{customer.role}</span></td>
                    <td>
                      <span className={`status status--${customer.active ? 'success' : 'muted'}`}>
                        {customer.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{formatDate(customer.createdAt)}</td>
                    <td className="table__actions">
                      <Link to={`/admin/customers/${customer.id}`} className="btn btn--ghost btn--sm">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      ) : (
        !error && <EmptyState title="No customers found" message="Try a different search, or wait for the first registration." />
      )}

      <div className="admin-note">
        The existing authentication schema has no enabled, locked, or deleted flag. Account deactivation is not
        supported, so every registered account is shown as active and no deactivate action is offered.
      </div>
    </div>
  );
}
