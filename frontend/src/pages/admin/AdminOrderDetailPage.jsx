import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAdminCustomer, getAdminOrder, updateAdminOrderStatus } from '../../api/admin.js';
import { useToast } from '../../context/ToastContext.jsx';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import Spinner from '../../components/Spinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { formatDate, formatMoney, friendlyStatus } from '../../utils/format.js';

const NEXT_ACTIONS = {
  PENDING_PAYMENT: [{ status: 'CANCELLED', label: 'Cancel order', tone: 'danger' }],
  PAYMENT_FAILED: [{ status: 'CANCELLED', label: 'Cancel order', tone: 'danger' }],
  CONFIRMED: [{ status: 'SHIPPED', label: 'Mark as shipped', tone: 'primary' }],
  SHIPPED: [{ status: 'DELIVERED', label: 'Mark as delivered', tone: 'success' }]
};

export default function AdminOrderDetailPage() {
  const { orderId } = useParams();
  const { push } = useToast();
  const [order, setOrder] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getAdminOrder(orderId);
      setOrder(response);

      if (response.userId) {
        getAdminCustomer(response.userId)
          .then(setCustomer)
          .catch(() => setCustomer(null));
      }
    } catch (exception) {
      setError(exception);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const actions = useMemo(() => NEXT_ACTIONS[order?.status] || [], [order?.status]);

  const handleTransition = async (targetStatus) => {
    const verb = targetStatus === 'CANCELLED'
      ? 'cancel'
      : targetStatus === 'SHIPPED'
        ? 'mark as shipped'
        : 'mark as delivered';

    if (!window.confirm(`Are you sure you want to ${verb} order #${order.id}?`)) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const updated = await updateAdminOrderStatus(order.id, targetStatus);
      setOrder(updated);
      push(`Order #${order.id} updated to ${friendlyStatus(targetStatus)}`, 'success');
    } catch (exception) {
      setError(exception);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <Spinner label="Loading order…" />;
  }

  if (error && !order) {
    return (
      <div>
        <ErrorAlert error={error} title="Order unavailable" />
        <Link to="/admin/orders" className="btn btn--ghost">← Back to orders</Link>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <AdminPageHeader title={`Order #${order.id}`} subtitle={`Placed ${formatDate(order.createdAt)}`}>
        <Link to="/admin/orders" className="btn btn--ghost">← Back to orders</Link>
      </AdminPageHeader>

      <ErrorAlert error={error} title="Order update failed" />

      <section className="admin-detail-grid">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Customer</h2>
              <p className="muted">Account associated with this order.</p>
            </div>
          </div>
          <dl className="admin-definition-list">
            <div><dt>Name</dt><dd>{customer?.name || '—'}</dd></div>
            <div><dt>Email</dt><dd>{order.userEmail}</dd></div>
            <div>
              <dt>Customer profile</dt>
              <dd><Link to={`/admin/customers/${order.userId}`}>User #{order.userId}</Link></dd>
            </div>
          </dl>
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Order summary</h2>
              <p className="muted">Current status and totals.</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <dl className="admin-definition-list">
            <div><dt>Items</dt><dd>{itemCount}</dd></div>
            <div><dt>Total</dt><dd><strong>{formatMoney(order.totalAmount)}</strong></dd></div>
            <div><dt>Last updated</dt><dd>{formatDate(order.updatedAt)}</dd></div>
            <div>
              <dt>Payment records</dt>
              <dd><Link to={`/admin/payments?query=${order.id}`}>View payments for order #{order.id}</Link></dd>
            </div>
          </dl>
        </article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <h2>Fulfillment actions</h2>
            <p className="muted">Only transitions supported by the order state machine are offered.</p>
          </div>
        </div>

        {actions.length ? (
          <div className="admin-action-row">
            {actions.map((action) => (
              <button
                key={action.status}
                type="button"
                className={`btn btn--${action.tone}`}
                disabled={busy}
                onClick={() => handleTransition(action.status)}
              >
                {busy ? 'Updating…' : action.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="admin-note">
            No further status changes are available for a {friendlyStatus(order.status).toLowerCase()} order.
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <h2>Items</h2>
            <p className="muted">Product snapshots captured when the order was placed.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Product ID</th>
                <th>Unit price</th>
                <th>Qty</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={`${item.productId}-${item.productName}`}>
                  <td>{item.productName}</td>
                  <td>#{item.productId}</td>
                  <td>{formatMoney(item.price)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatMoney(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4}>Total</td>
                <td>{formatMoney(order.totalAmount)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <div className="admin-note">
        The existing order schema stores the current status, creation time, and last update time. A full historical
        status audit trail is not persisted, so no fabricated timeline is shown.
      </div>
    </div>
  );
}
