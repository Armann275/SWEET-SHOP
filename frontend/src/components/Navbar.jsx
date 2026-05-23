import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useCartStore from '../store/cartStore';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const [cartOpen, setCartOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const items = useCartStore((s) => s.items);
  const navigate = useNavigate();

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <>
      <nav className="bg-white border-b border-pink-100 shadow-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="text-2xl font-extrabold text-pink-600 tracking-tight">
            🍭 SugarLane
          </Link>

          {/* Links */}
          <div className="flex items-center gap-6">
            <Link to="/products" className="text-gray-600 hover:text-pink-600 font-medium transition-colors">
              Products
            </Link>

            {user ? (
              <>
                <Link to="/orders" className="text-gray-600 hover:text-pink-600 font-medium transition-colors">
                  My Orders
                </Link>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="text-gray-600 hover:text-pink-600 font-medium transition-colors">
                    Admin
                  </Link>
                )}
                <span className="text-gray-500 text-sm">Hi, {user.name}</span>
                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-500 text-sm font-medium transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-pink-600 font-medium transition-colors">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}

            {/* Cart button */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative text-gray-600 hover:text-pink-600 transition-colors"
              aria-label="Open cart"
            >
              <span className="text-2xl">🛒</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
