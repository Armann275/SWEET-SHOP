import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="bg-pink-50 min-h-screen">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 py-24 text-center">
        <p className="text-pink-400 font-semibold uppercase tracking-widest mb-3">Welcome to</p>
        <h1 className="text-6xl font-extrabold text-gray-800 mb-6 leading-tight">
          Sugar<span className="text-pink-500">Lane</span> 🍭
        </h1>
        <p className="text-xl text-gray-500 max-w-xl mx-auto mb-10">
          Handcrafted sweets delivered to your door. Chocolates, gummies, lollipops, and more!
        </p>
        <Link
          to="/products"
          className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-colors shadow-lg hover:shadow-pink-200"
        >
          Shop Now
        </Link>
      </section>

      {/* Categories */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <h2 className="text-2xl font-extrabold text-gray-700 mb-6 text-center">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { emoji: '🍫', name: 'Chocolate', value: 'CHOCOLATE' },
            { emoji: '🐛', name: 'Gummies', value: 'GUMMIES' },
            { emoji: '🍭', name: 'Lollipops', value: 'LOLLIPOPS' },
            { emoji: '🍬', name: 'Hard Candy', value: 'HARD_CANDY' },
          ].map((cat) => (
            <Link
              key={cat.value}
              to={`/products?category=${cat.value}`}
              className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col items-center gap-3 group"
            >
              <span className="text-4xl group-hover:scale-110 transition-transform">{cat.emoji}</span>
              <span className="font-semibold text-gray-700">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
