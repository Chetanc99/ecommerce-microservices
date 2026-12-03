import { buildQuery, request } from './client.js';

export function listAdminProducts({
  query,
  category,
  brand,
  lowStock,
  outOfStock,
  page = 0,
  size = 20,
  sort = 'createdAt,desc'
} = {}) {
  return request(
    `/products/admin${buildQuery({
      query,
      category,
      brand,
      lowStock,
      outOfStock,
      page,
      size,
      sort
    })}`
  );
}

export function getAdminProductStats() {
  return request('/products/admin/stats');
}

export function listAdminOrders({
  query,
  status,
  userId,
  from,
  to,
  page = 0,
  size = 20,
  sort = 'createdAt,desc'
} = {}) {
  return request(
    `/orders/admin${buildQuery({ query, status, userId, from, to, page, size, sort })}`
  );
}

export function getAdminOrder(orderId) {
  return request(`/orders/admin/${orderId}`);
}

export function updateAdminOrderStatus(orderId, status) {
  return request(`/orders/admin/${orderId}/status`, {
    method: 'PUT',
    body: { status }
  });
}

export function getAdminOrderStats() {
  return request('/orders/admin/stats');
}

export function getAdminOrderAnalytics(days = 14) {
  return request(`/orders/admin/analytics${buildQuery({ days })}`);
}

export function listAdminPayments({
  query,
  status,
  from,
  to,
  page = 0,
  size = 20,
  sort = 'createdAt,desc'
} = {}) {
  return request(
    `/payments/admin${buildQuery({ query, status, from, to, page, size, sort })}`
  );
}

export function getAdminPayment(paymentId) {
  return request(`/payments/admin/${paymentId}`);
}

export function getAdminPaymentStats() {
  return request('/payments/admin/stats');
}

export function getAdminPaymentAnalytics(days = 14) {
  return request(`/payments/admin/analytics${buildQuery({ days })}`);
}

export function listAdminCustomers({ query, page = 0, size = 20, sort = 'createdAt,desc' } = {}) {
  return request(`/users/admin/customers${buildQuery({ query, page, size, sort })}`);
}

export function getAdminCustomer(userId) {
  return request(`/users/admin/customers/${userId}`);
}

export function getAdminCustomerStats() {
  return request('/users/admin/stats');
}
