import { useEffect, useState } from 'react';
import useAuthStore from '../../store/authStore';
import { getAllOrders, updateOrderStatus } from '../../api/orders';

const STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED'];

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  PAID: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-green-100 text-green-700',
};

export default function AdminOrders() {
  const token = useAuthStore((s) => s.token);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAllOrders(token)
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleStatusChange(orderId, status) {
    try {
      const updated = await updateOrderStatus(orderId, status, token);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: updated.status } : o)));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-800 mb-6">All Orders</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 mb-4">{error}</div>
      )}

      {loading ? (
        <div className="text-gray-400">Loading…</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Order ID</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Customer</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Date</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Total</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-bold text-gray-700">#{order.id}</td>
                  <td className="px-4 py-3 text-gray-600">{order.user?.email}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 font-semibold text-pink-600">
                    ${Number(order.total).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`text-xs font-semibold px-2 py-1 rounded-lg border-0 cursor-pointer ${
                        STATUS_COLORS[order.status]
                      }`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
