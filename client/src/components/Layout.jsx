import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, Boxes, ClipboardList, CreditCard, Home, LogOut, Users, UserCog } from 'lucide-react';
import { clearSession, getStoredUser, labels } from '../api/client.js';

const nav = [
  { to: '/', label: 'Головна', icon: Home },
  { to: '/customers', label: 'Клієнти', icon: Users },
  { to: '/orders', label: 'Замовлення', icon: ClipboardList },
  { to: '/resources', label: 'Ресурси', icon: Boxes },
  { to: '/payments', label: 'Оплати', icon: CreditCard },
  { to: '/reports', label: 'Звіти', icon: BarChart3 },
  { to: '/users', label: 'Користувачі', icon: UserCog, adminOnly: true }
];

export default function Layout() {
  const navigate = useNavigate();
  const user = getStoredUser();

  function logout() {
    clearSession();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <strong>Business Flow</strong>
          <span>IS малого бізнесу</span>
        </div>
        <nav className="nav">
          {nav
            .filter((item) => !item.adminOnly || user?.role === 'admin')
            .map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
        </nav>
        <div className="sidebar-footer">
          <span>{user?.name}</span>
          <small>{labels.roles[user?.role] || user?.role}</small>
          <button className="ghost-btn" onClick={logout} title="Вийти">
            <LogOut size={18} />
            Вийти
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
