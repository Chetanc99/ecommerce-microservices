import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAdminPayment } from '../../api/admin.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import Spinner from '../../components/Spinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

export default function AdminPaymentDetailPage() {
  const { paymentId } = useParams();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setPayment(await getAdminPayment(paymentId));
    } catch (exception) {
      setError(exception);
    } finally {
      setLoading(false);
    }
  }, [paymentId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <Spinner label="Loading payment…" />;
  }

  if (error && !payment) {
    return (
      <div>
        <ErrorAlert error={error} title="Payment unavailable" />
        <Link to="/admin/payments" className="btn btn--ghost">← Back to payments</Link>
      </div>
    );
  }

  if (!payment) {
    return null;
  }

  return (
    <div>
      <AdminPageHeader
        title={`Payment #${payment.id}`}
        subtitle={`Created ${formatDate(payment.createdAt)}`}
      >
        <Link to="/admin/payments" className="btn btn--ghost">← Back to payments</Link>
      </AdminPageHeader>

      <ErrorAlert error={error} title="Payment unavailable" />

      <section className="admin-detail-grid">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Payment summary</h2>
              <p className="muted">Amount and gateway settlement state.</p>
            </div>
            <StatusBadge status={payment.status} />
          </div>
          <dl className="admin-definition-list">
            <div><dt>Amount</dt><dd><strong>{formatMoney(payment.amount, payment.currency || 'INR')}</strong></dd></div>
            <div><dt>Currency</dt><dd>{payment.currency || '—'}</dd></div>
            <div><dt>Provider</dt><dd>Razorpay</dd></div>
            <div><dt>Method</dt><dd>Not recorded by the payment service</dd></div>
            <div><dt>Created</dt><dd>{formatDate(payment.createdAt)}</dd></div>
            <div><dt>Last updated</dt><dd>{formatDate(payment.updatedAt)}</dd></div>
          </dl>
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>References</h2>
              <p className="muted">Gateway identifiers and related records.</p>
            </div>
          </div>
          <dl className="admin-definition-list">
            <div>
              <dt>Order</dt>
              <dd><Link to={`/admin/orders/${payment.orderId}`}>Order #{payment.orderId}</Link></dd>
            </div>
            <div>
              <dt>Customer</dt>
              <dd>
                <Link to={`/admin/customers/${payment.userId}`}>{payment.userEmail}</Link>
                <div className="admin-table-subtext">User #{payment.userId}</div>
              </dd>
            </div>
            <div><dt>Razorpay order ID</dt><dd className="admin-mono">{payment.razorpayOrderId || '—'}</dd></div>
            <div><dt>Razorpay payment ID</dt><dd className="admin-mono">{payment.razorpayPaymentId || '—'}</dd></div>
          </dl>
        </article>
      </section>

      {payment.failureReason && (
        <section className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Failure details</h2>
              <p className="muted">Reported by the gateway or payment service.</p>
            </div>
          </div>
          <p className="admin-message">{payment.failureReason}</p>
        </section>
      )}

      <div className="admin-note">
        This page is read-only. Payment success is recorded only after Razorpay signature verification, and the
        current backend does not expose refund or manual settlement endpoints. Refunds are therefore unavailable here.
      </div>
    </div>
  );
}
