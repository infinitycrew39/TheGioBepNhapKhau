import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProductBySlug,
  fetchRelatedProducts,
  selectCurrentProduct,
  selectProductLoading,
  selectProductError,
  selectRelatedProducts,
  clearCurrentProduct,
} from '../redux/slices/productSlice';
import { formatPrice } from '../utils/helpers';
import { getProductImage, getPlaceholderImage } from '../utils/placeholderImages';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorMessage from '../components/Common/ErrorMessage';
import ProductCard from '../components/Product/ProductCard';
import OrderModal from '../components/OrderModal';

/**
 * ProductDetailPage - Trang chi tiết sản phẩm
 */
const ProductDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux state
  const product = useSelector(selectCurrentProduct);
  const loading = useSelector(selectProductLoading);
  const error = useSelector(selectProductError);
  const relatedProducts = useSelector(selectRelatedProducts);

  // Local state
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  // Fetch product on mount or slug change
  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top
    dispatch(fetchProductBySlug(slug));

    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [dispatch, slug]);

  // Fetch related products when product is loaded
  useEffect(() => {
    if (product?._id) {
      dispatch(fetchRelatedProducts(product._id));
    }
  }, [dispatch, product]);

  // Reset image state when product changes
  useEffect(() => {
    setSelectedImageIndex(0);
    setImageError(false);
    setQuantity(1);
  }, [product]);

  // Handlers
  const handleAddToCart = () => {
    if (!product) return;

    // TODO: Implement cart functionality
    console.log('Add to cart:', { product: product._id, quantity });
    alert(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    
    // Mở OrderModal
    setOrderModalOpen(true);
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 1 && value <= product.stock) {
      setQuantity(value);
    }
  };

  // Get image URL
  const getImageUrl = (index = selectedImageIndex) => {
    if (imageError) {
      return getPlaceholderImage(product.name, product.category);
    }
    if (product.images?.[index]?.url) {
      return product.images[index].url;
    }
    return getPlaceholderImage(product.name, product.category);
  };

  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <LoadingSpinner text="Đang tải thông tin sản phẩm..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto px-4 py-20">
        <ErrorMessage message={error} />
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/products')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Quay lại danh sách sản phẩm
          </button>
        </div>
      </div>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">😔</div>
        <h2 className="text-2xl font-bold mb-4">Không tìm thấy sản phẩm</h2>
        <p className="text-gray-600 mb-6">Sản phẩm bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.</p>
        <button
          onClick={() => navigate('/products')}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Xem tất cả sản phẩm
        </button>
      </div>
    );
  }

  const discountPercent = product.discount || 0;
  const hasDiscount = discountPercent > 0;
  const isOutOfStock = product.stock === 0;

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-600 mb-6 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-blue-600 transition-colors">
            Trang chủ
          </Link>
          <span>/</span>
          <Link to="/products" className="hover:text-blue-600 transition-colors">
            Sản phẩm
          </Link>
          <span>/</span>
          <span className="text-gray-800 font-medium">{product.name}</span>
        </nav>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 bg-white rounded-lg shadow-sm p-6 lg:p-8 mb-12">
          {/* Left Column - Images */}
          <div>
            {/* Main Image */}
            <div className="bg-gray-100 rounded-lg overflow-hidden mb-4 aspect-square">
              <img
                src={getImageUrl()}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
              />
            </div>

            {/* Thumbnail Gallery */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedImageIndex(index);
                      setImageError(false);
                    }}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all hover:border-blue-400 ${
                      selectedImageIndex === index
                        ? 'border-blue-600 ring-2 ring-blue-200'
                        : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={img.url || getPlaceholderImage(product.name, product.category)}
                      alt={img.alt || `${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Product Info */}
          <div>
            {/* Brand */}
            <p className="text-sm text-gray-500 uppercase font-semibold mb-2 tracking-wide">
              {product.brand}
            </p>

            {/* Product Name */}
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              {product.name}
            </h1>

            {/* Short Description */}
            {product.shortDescription && (
              <p className="text-gray-600 mb-6 leading-relaxed">
                {product.shortDescription}
              </p>
            )}

            {/* Rating & Reviews & Sold */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className={`w-5 h-5 ${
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
                <span className="text-gray-700 font-medium">
                  {product.ratings.toFixed(1)}
                </span>
                <span className="text-gray-500">
                  ({product.numOfReviews} đánh giá)
                </span>
              </div>
              <span className="text-gray-300">|</span>
              <span className="text-gray-700">
                <span className="font-semibold">{product.soldCount || 0}</span> đã bán
              </span>
            </div>

            {/* Price */}
            <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-lg p-6 mb-6">
              <div className="flex items-baseline gap-4 mb-2 flex-wrap">
                <span className="text-4xl font-bold text-red-600">
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && product.originalPrice && (
                  <>
                    <span className="text-xl text-gray-400 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                    <span className="bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">
                      Giảm {discountPercent}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm text-gray-600">
                💰 Đã bao gồm VAT • 🚚 Miễn phí vận chuyển đơn hàng &gt; 5 triệu
              </p>
            </div>

            {/* Stock Status */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-gray-700 font-medium">Tình trạng:</span>
                {isOutOfStock ? (
                  <span className="text-red-600 font-semibold">Hết hàng</span>
                ) : (
                  <span className="text-green-600 font-semibold">
                    Còn {product.stock} sản phẩm
                  </span>
                )}
              </div>
            </div>

            {/* Quantity Selector */}
            {!isOutOfStock && (
              <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-3">
                  Số lượng:
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border-2 border-gray-300 rounded-lg overflow-hidden">
                    <button
                      onClick={decreaseQuantity}
                      disabled={quantity <= 1}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold text-lg"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={handleQuantityChange}
                      min="1"
                      max={product.stock}
                      className="w-16 text-center font-semibold text-lg py-2 border-x-2 border-gray-300 focus:outline-none"
                    />
                    <button
                      onClick={increaseQuantity}
                      disabled={quantity >= product.stock}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold text-lg"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-gray-500 text-sm">
                    ({product.stock} sản phẩm có sẵn)
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-md hover:shadow-lg"
              >
                🛒 Thêm vào giỏ hàng
              </button>
              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="flex-1 bg-red-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-md hover:shadow-lg"
              >
                ⚡ Mua ngay
              </button>
            </div>

            {/* Policies */}
            <div className="bg-blue-50 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <span className="text-2xl">✅</span>
                <span>Bảo hành chính hãng {product.specs?.warranty || '2 năm'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <span className="text-2xl">🚚</span>
                <span>Miễn phí vận chuyển toàn quốc</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <span className="text-2xl">↩️</span>
                <span>Đổi trả trong 7 ngày nếu có lỗi từ nhà sản xuất</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="bg-white rounded-lg shadow-sm p-6 lg:p-8 mb-12">
          {/* Description */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 pb-3 border-b-2 border-blue-600 inline-block">
              📝 Mô tả sản phẩm
            </h2>
            <div className="prose max-w-none mt-6">
              <p className="text-gray-600 leading-relaxed text-lg">
                {product.description}
              </p>
            </div>
          </div>

          {/* Specifications */}
          {(() => {
            // Check if there are any valid specs to display
            if (!product.specs) return null;
            
            const validSpecs = Object.entries(product.specs).filter(
              ([key, value]) => key !== '_id' && value && value.toString().trim() !== ''
            );
            
            if (validSpecs.length === 0) return null;

            return (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 pb-3 border-b-2 border-blue-600 inline-block">
                  ⚙️ Thông số kỹ thuật
                </h2>
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full">
                    <tbody className="divide-y divide-gray-200">
                      {validSpecs.map(([key, value]) => {
                        // Format key name - match with AddProduct/EditProduct spec options
                        const keyMap = {
                          power: 'Công suất (Power)',
                          material: 'Chất liệu (Material)',
                          size: 'Kích thước (Size)',
                          weight: 'Trọng lượng (Weight)',
                          origin: 'Xuất xứ (Origin)',
                          warranty: 'Bảo hành (Warranty)',
                          features: 'Tính năng (Features)',
                          numberOfBurners: 'Số bếp (Number of Burners)',
                          safetyFeatures: 'Tính năng an toàn (Safety Features)',
                        };

                        const displayKey = keyMap[key] || key;
                        const displayValue = Array.isArray(value)
                          ? value.join(', ')
                          : value.toString();

                        return (
                          <tr key={key} className="hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-6 font-semibold text-gray-700 bg-gray-50 w-1/3">
                              {displayKey}
                            </td>
                            <td className="py-4 px-6 text-gray-600">{displayValue}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-6">
              🔥 Sản phẩm liên quan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct._id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Order Modal */}
      <OrderModal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        products={[
          {
            name: product.name,
            sku: product.sku,
            price: product.price,
            quantity: quantity,
          },
        ]}
      />
    </div>
  );
};

export default ProductDetailPage;
