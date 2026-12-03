import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAdminOrderAnalytics,
  getAdminOrderStats,
  getAdminPaymentAnalytics,
  getAdminPaymentStats,
  getAdminProductStats
} from '../../api/admin.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminStatCard from '../../components/admin/AdminStatCard.jsx';
import AdminBarChart from '../../components/admin/AdminBarChart.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Spinner from '../../components/Spinner.jsx';
import { formatMoney } from '../../utils/format.js';

function dateLabel(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export default function AdminReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [
        productStats,
        orderStats,
        paymentStats,
        orderAnalytics,
        paymentAnalytics
      ] = await Promise.all([
        getAdminProductStats(),
        getAdminOrderStats(),
        getAdminPaymentStats(),
        getAdminOrderAnalytics(30),
        getAdminPaymentAnalytics(30)
      ]);

      setData({ productStats, orderStats, paymentStats, orderAnalytics, paymentAnalytics });
    } catch (exception) {
      setError(exception);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <Spinner label="Building reports…" />;
  }

  if (error || !data) {
    return (
      <div>
        <AdminPageHeader title="Reports" subtitle="Live sales, revenue, and catalog reporting." />
        <ErrorAlert error={error} title="Reports unavailable" />
        <button type="button" className="btn btn--primary" onClick={load}>Try again</button>
      </div>
    );
  }

  const { productStats, orderStats, paymentStats, orderAnalytics, paymentAnalytics } = data;

  const orderChart = orderAnalytics.salesOverview.map((point) => ({
    label: dateLabel(point.date),
    value: point.orders
  }));

  const revenueChart = paymentAnalytics.revenueByDay.map((point) => ({
    label: dateLabel(point.date),
    value: point.amount
  }));

  const totalOrderedRevenue = orderAnalytics.salesOverview.reduce(
    (sum, point) => sum + Number(point.revenue || 0),
    0
  );

  return (
    <div>
      <AdminPageHeader
        title="Reports"
        subtitle="30-day operational and revenue reporting computed from live service data."
      >
        <button type="button" className="btn btn--ghost btn--sm" onClick={load}>Refresh</button>
      </AdminPageHeader>

      <ErrorAlert error={error} title="Reports unavailable" />

      <section className="admin-stat-grid">
        <AdminStatCard label="Revenue (verified payments)" value={formatMoney(paymentStats.successfulRevenue)} tone="success" />
        <AdminStatCard label="Order value (30 days)" value={formatMoney(totalOrderedRevenue)} hint="Confirmed, shipped, delivered" />
        <AdminStatCard label="Orders (30 days)" value={orderAnalytics.salesOverview.reduce((sum, point) => sum + point.orders, 0)} />
        <AdminStatCard label="Successful payments" value={paymentStats.successfulPayments} tone="success" />
        <AdminStatCard label="Failed payments" value={paymentStats.failedPayments} tone="danger" />
        <AdminStatCard label="Catalog size" value={productStats.totalProducts} hint={`${productStats.totalCategories} categories`} />
      </section>

      <section className="admin-grid admin-grid--two">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Orders per day</h2>
              <p className="muted">Paid orders over the last 30 days.</p>
            </div>
          </div>
          <AdminBarChart data={orderChart} valueFormatter={(value) => `${value} orders`} emptyLabel="No paid orders in this period" />
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Revenue per day</h2>
              <p className="muted">Verified successful payments over the last 30 days.</p>
            </div>
          </div>
          <AdminBarChart data={revenueChart} valueFormatter={formatMoney} emptyLabel="No successful payments in this period" />
        </article>
      </section>

      <section className="admin-grid admin-grid--two">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Order status breakdown</h2>
              <p className="muted">Current orders by status.</p>
            </div>
          </div>
          <dl className="admin-definition-list">
            <div><dt>Awaiting payment</dt><dd>{orderStats.pendingOrders}</dd></div>
            <div><dt>Confirmed</dt><dd>{orderStats.confirmedOrders}</dd></div>
            <div><dt>Shipped</dt><dd>{orderStats.shippedOrders}</dd></div>
            <div><dt>Delivered</dt><dd>{orderStats.deliveredOrders}</dd></div>
            <div><dt>Payment failed</dt><dd>{orderStats.paymentFailedOrders}</dd></div>
            <div><dt>Cancelled</dt><dd>{orderStats.cancelledOrders}</dd></div>
            <div><dt>Total</dt><dd><strong>{orderStats.totalOrders}</strong></dd></div>
          </dl>
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Best-selling products</h2>
              <p className="muted">Ranked by quantity sold on paid orders.</p>
            </div>
            <Link to="/admin/products" className="link-button">Manage products</Link>
          </div>

          {orderAnalytics.bestSelling.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty sold</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {orderAnalytics.bestSelling.map((product) => (
                    <tr key={`${product.productId}-${product.productName}`}>
                      <td>
                        {product.productName}
                        <div className="admin-table-subtext">Product #{product.productId}</div>
                      </td>
                      <td>{product.quantitySold}</td>
                      <td>{formatMoney(product.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="No paid sales yet" message="Best sellers appear after the first verified payment." />
          )}
        </article>
      </section>

      <section className="admin-grid admin-grid--two">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Catalog health</h2>
              <p className="muted">Inventory signals and category coverage.</p>
            </div>
            <Link to="/admin/products?lowStock=true" className="link-button">Review low stock</Link>
          </div>
          <div className="admin-inline-stats">
            <span><strong>{productStats.totalProducts}</strong> products</span>
            <span><strong>{productStats.totalCategories}</strong> categories</span>
            <span><strong>{productStats.lowStockProducts}</strong> low stock</span>
            <span><strong>{productStats.outOfStockProducts}</strong> out of stock</span>
            <span><strong>{productStats.brands?.length ?? 0}</strong> brands</span>
          </div>
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Payment health</h2>
              <p className="muted">Gateway outcomes recorded by the payment service.</p>
            </div>
            <Link to="/admin/payments" className="link-button">View payments</Link>
          </div>
          <div className="admin-inline-stats">
            <span><strong>{paymentStats.totalPayments}</strong> total</span>
            <span><strong>{paymentStats.successfulPayments}</strong> successful</span>
            <span><strong>{paymentStats.pendingPayments}</strong> pending</span>
            <span><strong>{paymentStats.failedPayments}</strong> failed</span>
          </div>
        </article>
      </section>

      <div className="admin-note">
        Reports are derived from the current order and payment records. Payment method is not stored, refunds are not
        exposed by the backend, and historical order status transitions are not persisted.
      </div>
    </div>
  );
}
