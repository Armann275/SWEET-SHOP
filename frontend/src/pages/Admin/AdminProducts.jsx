import { useEffect, useState } from 'react';
import useAuthStore from '../../store/authStore';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../../api/products';

const CATEGORIES = ['CHOCOLATE', 'GUMMIES', 'LOLLIPOPS', 'HARD_CANDY'];
const CATEGORY_LABELS = {
  CHOCOLATE: 'Chocolate',
  GUMMIES: 'Gummies',
  LOLLIPOPS: 'Lollipops',
  HARD_CANDY: 'Hard Candy',
};

const EMPTY_FORM = { name: '', description: '', price: '', imageUrl: '', category: 'CHOCOLATE', stock: '' };

export default function AdminProducts() {
  const token = useAuthStore((s) => s.token);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  function load() {
    getProducts().then(setProducts).finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(product) {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      imageUrl: product.imageUrl || '',
      category: product.category,
      stock: String(product.stock),
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave() {
    setFormError('');
    if (!form.name || !form.price || !form.stock) {
      return setFormError('Name, price, and stock are required');
    }
    setSaving(true);
    try {
      if (editing) {
        await updateProduct(editing.id, form, token);
      } else {
        await createProduct(form, token);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(product.id, token);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold text-gray-800">Products</h1>
        <button
          onClick={openCreate}
          className="bg-pink-500 hover:bg-pink-600 text-white px-5 py-2 rounded-xl font-semibold transition-colors"
        >
          + Add Product
        </button>
      </div>

      {loading ? (
        <div className="text-gray-400">Loading…</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Image</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Name</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Category</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Price</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Stock</th>
                <th className="text-left px-4 py-3 text-gray-500 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="w-10 h-10 rounded-lg bg-pink-50 overflow-hidden">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">🍬</div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                  <td className="px-4 py-3 text-gray-500">{CATEGORY_LABELS[p.category]}</td>
                  <td className="px-4 py-3 text-pink-600 font-semibold">${Number(p.price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-600">{p.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="text-blue-500 hover:text-blue-700 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="text-red-400 hover:text-red-600 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editing ? 'Edit Product' : 'Add Product'}
            </h2>

            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 mb-4 text-sm">
                {formError}
              </div>
            )}

            <div className="space-y-3">
              {[
                { label: 'Name *', key: 'name', type: 'text' },
                { label: 'Description', key: 'description', type: 'text' },
                { label: 'Price *', key: 'price', type: 'number' },
                { label: 'Image URL', key: 'imageUrl', type: 'url' },
                { label: 'Stock *', key: 'stock', type: 'number' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-pink-500 hover:bg-pink-600 text-white py-2 rounded-xl font-semibold transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
              <button
                onClick={() => setModalOpen(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-xl font-semibold transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
