import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/helpers';
import { getProductImage, getPlaceholderImage } from '../../utils/placeholderImages';
import { useState } from 'react';

/**
 * ProductCard Component
 * Hiển thị thông tin cơ bản của 1 sản phẩm
 */
const ProductCard = ({ product }) => {
  const discountPercent = product.discount || 0;
  const hasDiscount = discountPercent > 0;
  const [imageError, setImageError] = useState(false);
  
  // Get image URL with fallback
  const imageUrl = imageError 
    ? getPlaceholderImage(product.name, product.category)
    : getProductImage(product);

  const handleImageError = () => {
    console.warn('Image failed to load for product:', product.name);
    setImageError(true);
  };

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group block bg-white rounded-lg shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 hover:border-blue-500"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={product.images?.[0]?.alt || product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          loading="lazy"
          onError={handleImageError}
        />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-2">
          {hasDiscount && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              -{discountPercent}%
            </span>
          )}
          {product.isFeatured && (
            <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded">
              ⭐ Nổi bật
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">
              🆕 Mới về
            </span>
          )}
        </div>

        {/* Out of Stock Overlay */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="bg-gray-800 text-white px-4 py-2 rounded-lg font-semibold">
              Hết hàng
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Brand */}
        <p className="text-xs text-gray-500 uppercase font-medium mb-1">
          {product.brand}
        </p>

        {/* Product Name */}
        <h3 className="text-sm font-semibold text-gray-800 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>

        {/* Rating & Reviews */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(product.ratings)
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300'
                }`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs text-gray-500">
            ({product.numOfReviews || 0})
          </span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-red-600">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Additional Info */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1">
            📦 Còn {product.stock} sp
          </span>
          {product.soldCount > 0 && (
            <span className="flex items-center gap-1">
              🔥 Đã bán {product.soldCount}
            </span>
          )}
        </div>
      </div>

      {/* Hover Effect - Quick View Button */}
      <div className="px-4 pb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
          Xem chi tiết
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;
