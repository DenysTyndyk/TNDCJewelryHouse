import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import { useLanguage } from '../../context/languageContext';

function AdminLayout() {
  const { user } = useAuth();
  const { t } = useLanguage();
  return (
    <main className="section container">
      <nav className="btn-group" aria-label="Admin">
        <NavLink to="/admin/products" className={({ isActive }) => `btn ${isActive ? 'btn--primary' : 'btn--ghost'}`}>
          {t('admin.products')}
        </NavLink>
        {user?.role === 'Admin' && (
          <NavLink to="/admin/rates" className={({ isActive }) => `btn ${isActive ? 'btn--primary' : 'btn--ghost'}`}>
            {t('admin.rates')}
          </NavLink>
        )}
      </nav>
      <Outlet />
    </main>
  );
}

export default AdminLayout;
