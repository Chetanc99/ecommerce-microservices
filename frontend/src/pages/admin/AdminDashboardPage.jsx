import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAdminOrderAnalytics,
  getAdminOrderStats,
  getAdminPaymentAnalytics,
  getAdminPaymentStats,
  getAdminProductStats,
  getAdminCustomerStats,
  listAdminOrders
} from '../../api/admin.js';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import AdminStatCard from '../../components/admin/AdminStatCard.jsx';
import AdminBarChart from '../../components/admin/AdminBarChart.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import Spinner from '../../components/Spinner.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { formatDate, formatMoney } from '../../utils/format.js';

function chartDateLabel(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export default function AdminDashboardPage() {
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
        customerStats,
        recentOrders,
        orderAnalytics,
        paymentAnalytics
      ] = await Promise.all([
        getAdminProductStats(),
        getAdminOrderStats(),
        getAdminPaymentStats(),
        getAdminCustomerStats(),
        listAdminOrders({ size: 6 }),
        getAdminOrderAnalytics(14),
        getAdminPaymentAnalytics(14)
      ]);

      setData({
        productStats,
        orderStats,
        paymentStats,
        customerStats,
        recentOrders,
        orderAnalytics,
        paymentAnalytics
      });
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
    return <Spinner label="Loading dashboard…" />;
  }

  if (error || !data) {
    return (
      <div>
        <AdminPageHeader title="Dashboard" subtitle="Live data from the ShopNexa services." />
        <ErrorAlert error={error} title="Dashboard unavailable" />
        <button type="button" className="btn btn--primary" onClick={load}>
          Try again
        </button>
      </div>
    );
  }

  const { productStats, orderStats, paymentStats, customerStats, recentOrders } = data;

  const salesChart = data.orderAnalytics.salesOverview.map((point) => ({
    label: chartDateLabel(point.date),
    value: point.orders
  }));

  const revenueChart = data.paymentAnalytics.revenueByDay.map((point) => ({
    label: chartDateLabel(point.date),
    value: point.amount
  }));

  return (
    <div>
      <AdminPageHeader title="Dashboard" subtitle="Live operational and revenue overview from the backend services.">
        <button type="button" className="btn btn--ghost btn--sm" onClick={load}>
          Refresh
        </button>
      </AdminPageHeader>

      <section className="admin-stat-grid" aria-label="Business summary">
        <AdminStatCard label="Total products" value={productStats.totalProducts} hint={`${productStats.lowStockProducts} low stock`} />
        <AdminStatCard label="Total orders" value={orderStats.totalOrders} hint={`${orderStats.pendingOrders} awaiting payment`} />
        <AdminStatCard label="Total customers" value={customerStats.totalCustomers} hint={`${customerStats.newCustomersThisMonth} joined this month`} />
        <AdminStatCard
          label="Total revenue"
          value={formatMoney(paymentStats.successfulRevenue)}
          hint="Verified successful payments"
          tone="success"
        />
        <AdminStatCard label="Pending orders" value={orderStats.pendingOrders} hint="Payment not completed" tone="warning" />
        <AdminStatCard label="Delivered orders" value={orderStats.deliveredOrders} tone="success" />
        <AdminStatCard label="Cancelled orders" value={orderStats.cancelledOrders} tone="muted" />
        <AdminStatCard label="Successful payments" value={paymentStats.successfulPayments} tone="success" />
        <AdminStatCard label="Failed payments" value={paymentStats.failedPayments} tone="danger" />
      </section>

      <section className="admin-grid admin-grid--two">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Sales overview</h2>
              <p className="muted">Paid order count over the last 14 days.</p>
            </div>
          </div>
          <AdminBarChart data={salesChart} valueFormatter={(value) => `${value} orders`} />
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Revenue analytics</h2>
              <p className="muted">Verified successful payments over the last 14 days.</p>
            </div>
          </div>
          <AdminBarChart data={revenueChart} valueFormatter={formatMoney} />
        </article>
      </section>

      <section className="admin-grid admin-grid--two">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Recent orders</h2>
              <p className="muted">Latest orders across all customers.</p>
            </div>
            <Link to="/admin/orders" className="link-button">View all</Link>
          </div>

          {recentOrders.content.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.content.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link to={`/admin/orders/${order.id}`}>#{order.id}</Link>
                        <div className="admin-table-subtext">{formatDate(order.createdAt)}</div>
                      </td>
                      <td>{order.userEmail}</td>
                      <td>{formatMoney(order.totalAmount)}</td>
                      <td><StatusBadge status={order.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="No orders yet" message="Orders will appear here after the first checkout." />
          )}
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Best-selling products</h2>
              <p className="muted">Ranked by quantity sold on paid orders.</p>
            </div>
          </div>

          {data.orderAnalytics.bestSelling.length ? (
            <ol className="admin-ranked-list">
              {data.orderAnalytics.bestSelling.map((product, index) => (
                <li key={`${product.productId}-${product.productName}`}>
                  <span className="admin-ranked-list__position">{index + 1}</span>
                  <span className="admin-ranked-list__body">
                    <strong>{product.productName}</strong>
                    <small>{product.quantitySold} sold</small>
                  </span>
                  <span className="admin-ranked-list__value">{formatMoney(product.revenue)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState title="No paid sales yet" message="Best sellers appear once verified payments exist." />
          )}
        </article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <h2>Catalog health</h2>
            <p className="muted">Inventory signals from the product service.</p>
          </div>
          <Link to="/admin/products?lowStock=true" className="link-button">Review low stock</Link>
        </div>
        <div className="admin-inline-stats">
          <span><strong>{productStats.totalCategories}</strong> categories</span>
          <span><strong>{productStats.lowStockProducts}</strong> low stock</span>
          <span><strong>{productStats.outOfStockProducts}</strong> out of stock</span>
          <span><strong>{paymentStats.pendingPayments}</strong> pending payments</span>
        </div>
      </section>
    </div>
  );
}
