import useCartStore from '../store/cartStore';

const CATEGORY_COLORS = {
  CHOCOLATE: 'bg-amber-700 text-white',
  GUMMIES: 'bg-green-500 text-white',
  LOLLIPOPS: 'bg-pink-500 text-white',
  HARD_CANDY: 'bg-purple-500 text-white',
};

const CATEGORY_LABELS = {
  CHOCOLATE: 'Chocolate',
  GUMMIES: 'Gummies',
  LOLLIPOPS: 'Lollipops',
  HARD_CANDY: 'Hard Candy',
};

export default function ProductCard({ product }) {
  const addToCart = useCartStore((s) => s.addToCart);
  const outOfStock = product.stock === 0;

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
      <div className="relative h-48 bg-pink-50">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🍬</div>
        )}
        <span
          className={`absolute top-2 left-2 text-xs font-semibold px-2 py-1 rounded-full ${
            CATEGORY_COLORS[product.category] || 'bg-gray-200 text-gray-700'
          }`}
        >
          {CATEGORY_LABELS[product.category] || product.category}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1">{product.name}</h3>
        {product.description && (
          <p className="text-gray-500 text-sm mb-2 line-clamp-2">{product.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-2xl font-bold text-pink-600">
            ${Number(product.price).toFixed(2)}
          </span>
          <button
            onClick={() => !outOfStock && addToCart(product)}
            disabled={outOfStock}
            className={`px-4 py-2 rounded-xl font-semibold text-sm transition-colors ${
              outOfStock
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-pink-500 hover:bg-pink-600 text-white'
            }`}
          >
            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
