import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import { createOrder } from '../api/orders';

export default function Checkout() {
  const { items, clearCart } = useCartStore();
  const token = useAuthStore((s) => s.token);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState(null);

  const grandTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (!token) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 text-lg mb-4">Please sign in to checkout.</p>
        <Link to="/login" className="text-pink-600 font-semibold hover:underline">Sign In</Link>
      </div>
    );
  }

  if (confirmedOrderId) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-extrabold text-gray-800 mb-2">Order Placed!</h2>
        <p className="text-gray-500 mb-1">Your order #{confirmedOrderId} has been confirmed.</p>
        <p className="text-gray-500 mb-6">We&apos;ll notify you when it ships.</p>
        <div className="flex gap-3 justify-center">
          <Link
            to="/orders"
            className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            View Orders
          </Link>
          <Link
            to="/products"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 text-lg mb-4">Your cart is empty.</p>
        <Link to="/products" className="text-pink-600 font-semibold hover:underline">Browse products</Link>
      </div>
    );
  }

  async function handlePlaceOrder() {
    setError('');
    setLoading(true);
    try {
      const orderItems = items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
      const order = await createOrder(orderItems, token);
      clearCart();
      setConfirmedOrderId(order.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold text-gray-800 mb-6">Checkout</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 mb-6">
          {error}
        </div>
      )}

      {/* Order Summary */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-700 mb-4">Order Summary</h2>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.productId} className="flex justify-between items-center">
              <div>
                <span className="font-medium text-gray-800">{item.name}</span>
                <span className="text-gray-400 text-sm ml-2">× {item.quantity}</span>
              </div>
              <span className="font-semibold text-gray-700">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t mt-4 pt-4 flex justify-between text-xl font-extrabold">
          <span>Total</span>
          <span className="text-pink-600">${grandTotal.toFixed(2)}</span>
        </div>
      </div>

      <button
        onClick={handlePlaceOrder}
        disabled={loading}
        className="w-full bg-pink-500 hover:bg-pink-600 text-white py-4 rounded-xl font-bold text-lg transition-colors disabled:opacity-50"
      >
        {loading ? 'Placing Order…' : 'Place Order'}
      </button>
    </div>
  );
}
