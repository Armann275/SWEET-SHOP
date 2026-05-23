import { NavLink, Outlet, Navigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col pt-8 px-4 gap-2">
        <h2 className="text-lg font-extrabold text-pink-600 mb-6 px-2">Admin Panel</h2>
        <NavLink
          to="/admin/products"
          className={({ isActive }) =>
            `px-4 py-2 rounded-xl font-medium transition-colors ${
              isActive ? 'bg-pink-50 text-pink-600' : 'text-gray-600 hover:bg-gray-100'
            }`
          }
        >
          Products
        </NavLink>
        <NavLink
          to="/admin/orders"
          className={({ isActive }) =>
            `px-4 py-2 rounded-xl font-medium transition-colors ${
              isActive ? 'bg-pink-50 text-pink-600' : 'text-gray-600 hover:bg-gray-100'
            }`
          }
        >
          Orders
        </NavLink>
      </aside>

      {/* Content */}
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
