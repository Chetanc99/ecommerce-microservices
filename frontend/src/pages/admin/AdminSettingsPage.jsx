import { useState } from 'react';
import { changePassword } from '../../api/auth.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';

const EMPTY_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    if (form.newPassword.length < 8) {
      setError({ message: 'New password must contain at least 8 characters.' });
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError({ message: 'New password and confirmation do not match.' });
      return;
    }

    setSaving(true);

    try {
      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      setForm(EMPTY_FORM);
      push('Admin password updated', 'success');
    } catch (exception) {
      setError(exception);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Settings"
        subtitle="Administrator account and read-only platform configuration."
      />

      <section className="admin-detail-grid">
        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Administrator</h2>
              <p className="muted">Signed-in account details.</p>
            </div>
            <span className="admin-role-pill">ADMIN</span>
          </div>
          <dl className="admin-definition-list">
            <div><dt>Name</dt><dd>{user?.name || '—'}</dd></div>
            <div><dt>Email</dt><dd>{user?.email || '—'}</dd></div>
            <div><dt>Role</dt><dd>{user?.role || '—'}</dd></div>
            <div><dt>User ID</dt><dd>{user?.id ? `#${user.id}` : '—'}</dd></div>
          </dl>
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Store configuration</h2>
              <p className="muted">Values are managed by backend environment configuration.</p>
            </div>
          </div>
          <dl className="admin-definition-list">
            <div><dt>Storefront</dt><dd>ShopNexa</dd></div>
            <div><dt>Currency</dt><dd>INR (Razorpay configuration)</dd></div>
            <div><dt>Payment provider</dt><dd>Razorpay — test mode</dd></div>
            <div><dt>Refunds</dt><dd>Not available in the current backend</dd></div>
            <div><dt>Customer deactivation</dt><dd>Not supported by the current auth schema</dd></div>
            <div><dt>Category management</dt><dd>Derived from product categories</dd></div>
          </dl>
        </article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <h2>Change admin password</h2>
            <p className="muted">Updates the password for the signed-in administrator only.</p>
          </div>
        </div>

        <ErrorAlert error={error} title="Password change failed" />

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-form__grid">
            <label className="admin-form__span">
              Current password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={form.currentPassword}
                onChange={update('currentPassword')}
              />
            </label>

            <label>
              New password
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={form.newPassword}
                onChange={update('newPassword')}
              />
            </label>

            <label>
              Confirm new password
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
              />
            </label>
          </div>

          <div className="admin-form__actions">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Updating…' : 'Update password'}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setForm(EMPTY_FORM);
                setError(null);
              }}
            >
              Clear
            </button>
          </div>
        </form>
      </section>

      <div className="admin-note">
        Secrets such as JWT signing keys, database credentials, and Razorpay keys are intentionally not exposed in
        the admin UI. Seed administrators through the backend <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code>
        environment variables; no default admin password is hardcoded.
      </div>
    </div>
  );
}
