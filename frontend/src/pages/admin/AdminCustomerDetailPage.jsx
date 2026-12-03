import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAdminCustomer, listAdminOrders } from '../../api/admin.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminStatCard from '../../components/admin/AdminStatCard.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Spinner from '../../components/Spinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

const ORDER_PAGE_SIZE = 10;

export default function AdminCustomerDetailPage() {
  const { customerId } = useParams();
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCustomer = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setCustomer(await getAdminCustomer(customerId));
    } catch (exception) {
      setError(exception);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);

    try {
      setOrders(await listAdminOrders({
        userId: customerId,
        page,
        size: ORDER_PAGE_SIZE
      }));
    } catch (exception) {
      setError(exception);
    } finally {
      setOrdersLoading(false);
    }
  }, [customerId, page]);

  useEffect(() => {
    loadCustomer();
  }, [loadCustomer]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  if (loading) {
    return <Spinner label="Loading customer…" />;
  }

  if (error && !customer) {
    return (
      <div>
        <ErrorAlert error={error} title="Customer unavailable" />
        <Link to="/admin/customers" className="btn btn--ghost">← Back to customers</Link>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  return (
    <div>
      <AdminPageHeader
        title={customer.name}
        subtitle={`Customer account created ${formatDate(customer.createdAt)}`}
      >
        <Link to="/admin/customers" className="btn btn--ghost">← Back to customers</Link>
      </AdminPageHeader>

      <ErrorAlert error={error} title="Some customer data could not be loaded" />

      <section className="admin-detail-grid">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Account</h2>
              <p className="muted">Read-only profile information.</p>
            </div>
            <span className={`status status--${customer.active ? 'success' : 'muted'}`}>
              {customer.active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <dl className="admin-definition-list">
            <div><dt>Name</dt><dd>{customer.name}</dd></div>
            <div><dt>Email</dt><dd>{customer.email}</dd></div>
            <div><dt>Role</dt><dd><span className="status status--info">{customer.role}</span></dd></div>
            <div><dt>User ID</dt><dd>#{customer.id}</dd></div>
            <div><dt>Joined</dt><dd>{formatDate(customer.createdAt)}</dd></div>
            <div><dt>Last updated</dt><dd>{formatDate(customer.updatedAt)}</dd></div>
          </dl>
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Order activity</h2>
              <p className="muted">Orders placed with this account.</p>
            </div>
          </div>
          <dl className="admin-definition-list">
            <div><dt>Total orders</dt><dd>{orders?.totalElements ?? '—'}</dd></div>
            <div><dt>Page</dt><dd>{orders ? `${orders.page + 1} of ${Math.max(orders.totalPages, 1)}` : '—'}</dd></div>
            <div>
              <dt>Filtered view</dt>
              <dd><Link to={`/admin/orders?userId=${customer.id}`}>Open orders for this customer</Link></dd>
            </div>
          </dl>
          <div className="admin-action-row">
            <Link to={`/admin/payments?query=${encodeURIComponent(customer.email)}`} className="btn btn--ghost btn--sm">
              View payments
            </Link>
          </div>
        </article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <h2>Recent orders</h2>
            <p className="muted">Latest orders for this customer.</p>
          </div>
        </div>

        {ordersLoading ? (
          <Spinner label="Loading orders…" />
        ) : orders?.content?.length ? (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Placed</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {orders.content.map((order) => (
                    <tr key={order.id}>
                      <td><Link to={`/admin/orders/${order.id}`}>#{order.id}</Link></td>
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

            <div className="admin-pager-row">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={page <= 0}
                onClick={() => setPage((value) => Math.max(0, value - 1))}
              >
                ← Previous
              </button>
              <span className="muted">
                Page {orders.page + 1} of {Math.max(orders.totalPages, 1)}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={orders.last}
                onClick={() => setPage((value) => value + 1)}
              >
                Next →
              </button>
            </div>
          </>
        ) : (
          <EmptyState
            title="No orders yet"
            message="This customer has not placed any orders."
          />
        )}
      </section>

      <div className="admin-note">
        Passwords, password hashes, tokens, and credentials are never returned by the customer API or displayed here.
        The current schema does not support account deactivation.
      </div>
    </div>
  );
}
