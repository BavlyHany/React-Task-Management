import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import './Layout.scss';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-layout">
      <aside className="app-layout__sidebar">
        <div className="app-layout__brand">TaskFlow</div>
        <nav className="app-layout__nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `app-layout__link ${isActive ? 'app-layout__link--active' : ''}`
            }
          >
            Dashboard
          </NavLink>
        </nav>
      </aside>

      <div className="app-layout__main">
        <header className="app-layout__header">
          <div className="app-layout__welcome">
            Welcome back, <strong>{user?.name || 'User'}</strong>
          </div>

          <div className="app-layout__actions">
            <button
              type="button"
              className="app-layout__theme-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>

            <button
              type="button"
              className="app-layout__logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="app-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};