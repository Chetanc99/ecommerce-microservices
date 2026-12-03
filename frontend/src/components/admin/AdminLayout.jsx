import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', symbol: '◫' },
  { to: '/admin/products', label: 'Products', symbol: '▦', end: true },
  { to: '/admin/products/new', label: 'Add product', symbol: '+' },
  { to: '/admin/categories', label: 'Categories', symbol: '☷' },
  { to: '/admin/orders', label: 'Orders', symbol: '▤' },
  { to: '/admin/payments', label: 'Payments', symbol: '₹' },
  { to: '/admin/customers', label: 'Customers', symbol: '◎' },
  { to: '/admin/reports', label: 'Reports', symbol: '⌁' },
  { to: '/admin/settings', label: 'Settings', symbol: '⚙' }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className={`admin-shell ${menuOpen ? 'admin-shell--menu-open' : ''}`}>
      <button
        type="button"
        className="admin-menu-toggle"
        aria-label="Toggle admin navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
      >
        ☰
      </button>

      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <Link to="/admin/dashboard" className="admin-brand">
            <span className="admin-brand__mark">S</span>
            <span>
              <strong>ShopNexa</strong>
              <small>Admin console</small>
            </span>
          </Link>
          <button
            type="button"
            className="admin-sidebar__close"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav__link ${isActive ? 'is-active' : ''}`}
            >
              <span className="admin-nav__symbol" aria-hidden="true">{item.symbol}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <Link to="/" className="admin-nav__link admin-nav__link--muted">
            <span className="admin-nav__symbol" aria-hidden="true">↗</span>
            View storefront
          </Link>
          <div className="admin-user">
            <span className="admin-user__avatar">{(user?.name || user?.email || 'A').charAt(0).toUpperCase()}</span>
            <span className="admin-user__details">
              <strong>{user?.name || 'Administrator'}</strong>
              <small>{user?.email}</small>
            </span>
          </div>
          <button type="button" className="btn btn--ghost btn--block btn--sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar__store">ShopNexa</span>
            <span className="admin-topbar__divider">/</span>
            <span>Administration</span>
          </div>
          <div className="admin-topbar__right">
            <span className="admin-role-pill">ADMIN</span>
            <span className="muted">{user?.email}</span>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
