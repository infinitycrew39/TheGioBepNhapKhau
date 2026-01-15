import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  fetchFeaturedProducts,
  fetchNewArrivals,
  fetchBestSellers,
  selectFeaturedProducts,
  selectFeaturedLoading,
  selectNewArrivals,
  selectNewArrivalsLoading,
  selectBestSellers,
  selectBestSellersLoading,
} from '../redux/slices/productSlice';
import ProductCard from '../components/Product/ProductCard';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import EmptyState from '../components/Common/EmptyState';

/**
 * Home Page - Trang chủ
 * Hiển thị: Hero banner, Featured products, New arrivals, Categories
 */
const HomePage = () => {
  const dispatch = useDispatch();

  // Selectors
  const featuredProducts = useSelector(selectFeaturedProducts);
  const featuredLoading = useSelector(selectFeaturedLoading);
  
  const newArrivals = useSelector(selectNewArrivals);
  const newArrivalsLoading = useSelector(selectNewArrivalsLoading);
  
  const bestSellers = useSelector(selectBestSellers);
  const bestSellersLoading = useSelector(selectBestSellersLoading);

  // Get auth state for admin check
  const { user } = useSelector((state) => state.auth);

  // Fetch data on mount
  useEffect(() => {
    console.log('HomePage: Fetching products...');
    dispatch(fetchFeaturedProducts(8));
    dispatch(fetchNewArrivals(8));
    dispatch(fetchBestSellers(8));
  }, [dispatch]);

  // Debug: Log product data
  useEffect(() => {
    console.log('HomePage: Featured products:', featuredProducts);
    console.log('HomePage: New arrivals:', newArrivals);
    console.log('HomePage: Best sellers:', bestSellers);
  }, [featuredProducts, newArrivals, bestSellers]);

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-16 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              Thế Giới Bếp Nhập Khẩu
            </h1>
            <p className="text-xl lg:text-2xl mb-8 text-blue-100">
              Chuyên cung cấp bếp từ, bếp gas, bếp hồng ngoại cao cấp nhập khẩu chính hãng
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/products"
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
              >
                Xem sản phẩm
              </Link>
              <Link
                to="/products?category=bep-tu"
                className="bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-800 transition-colors border-2 border-white"
              >
                Bếp từ cao cấp
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4 p-6 bg-white rounded-lg shadow-sm">
              <div className="text-4xl">🚚</div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Miễn phí vận chuyển</h3>
                <p className="text-gray-600">Cho đơn hàng trên 5 triệu đồng</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-6 bg-white rounded-lg shadow-sm">
              <div className="text-4xl">✅</div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Bảo hành chính hãng</h3>
                <p className="text-gray-600">2 năm trên toàn quốc</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-6 bg-white rounded-lg shadow-sm">
              <div className="text-4xl">💯</div>
              <div>
                <h3 className="font-semibold text-lg mb-2">100% hàng chính hãng</h3>
                <p className="text-gray-600">Cam kết nguồn gốc xuất xứ rõ ràng</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              ⭐ Sản Phẩm Nổi Bật
            </h2>
            <p className="text-gray-600 text-lg">
              Những sản phẩm được khách hàng tin tưởng và lựa chọn nhiều nhất
            </p>
          </div>

          {featuredLoading ? (
            <LoadingSpinner text="Đang tải sản phẩm nổi bật..." />
          ) : featuredProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <div className="text-center mt-12">
                <Link
                  to="/products"
                  className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Xem tất cả sản phẩm →
                </Link>
              </div>
            </>
          ) : (
            <EmptyState 
              icon="⭐" 
              title="Chưa có sản phẩm nổi bật"
              message="Hãy quay lại sau để xem các sản phẩm nổi bật nhất của chúng tôi"
            />
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-12 text-center">
            Danh Mục Sản Phẩm
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: 'Bếp Từ', slug: 'bep-tu', icon: '🔥', color: 'blue' },
              { name: 'Bếp Gas', slug: 'bep-gas', icon: '⚡', color: 'orange' },
              { name: 'Bếp Hồng Ngoại', slug: 'bep-hong-ngoai', icon: '🌡️', color: 'red' },
              { name: 'Bếp Điện', slug: 'bep-dien', icon: '⚡', color: 'yellow' },
              { name: 'Máy Hút Mùi', slug: 'may-hut-mui', icon: '💨', color: 'gray' },
              { name: 'Bếp Đôi', slug: 'bep-doi', icon: '🔥🔥', color: 'purple' },
            ].map((category) => (
              <Link
                key={category.slug}
                to={`/products?category=${category.slug}`}
                className="group p-6 bg-white rounded-lg shadow-sm hover:shadow-xl transition-all duration-300 text-center border-2 border-transparent hover:border-blue-500"
              >
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              🆕 Sản Phẩm Mới Về
            </h2>
            <p className="text-gray-600 text-lg">
              Cập nhật những sản phẩm mới nhất từ các thương hiệu hàng đầu
            </p>
          </div>

          {newArrivalsLoading ? (
            <LoadingSpinner text="Đang tải sản phẩm mới..." />
          ) : newArrivals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState 
              icon="🆕" 
              title="Chưa có sản phẩm mới"
              message="Các sản phẩm mới sẽ được cập nhật sớm"
            />
          )}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              🔥 Sản Phẩm Bán Chạy
            </h2>
            <p className="text-gray-600 text-lg">
              Top sản phẩm được mua nhiều nhất trong tháng
            </p>
          </div>

          {bestSellersLoading ? (
            <LoadingSpinner text="Đang tải sản phẩm bán chạy..." />
          ) : bestSellers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestSellers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState 
              icon="🔥" 
              title="Chưa có sản phẩm bán chạy"
              message="Top sản phẩm bán chạy sẽ xuất hiện ở đây"
            />
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Tìm kiếm bếp hoàn hảo cho căn bếp của bạn?
          </h2>
          <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
            Đội ngũ tư vấn chuyên nghiệp của chúng tôi sẵn sàng hỗ trợ bạn 24/7
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/products"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Xem tất cả sản phẩm
            </Link>
            <a
              href="tel:0123456789"
              className="bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-800 transition-colors border-2 border-white"
            >
              📞 Gọi ngay: 0123 456 789
            </a>
          </div>
        </div>
      </section>

      {/* Admin Quick Access - Floating Button */}
      {user && user.role === 'admin' && (
        <Link
          to="/admin"
          className="fixed bottom-8 right-8 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4 rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 flex items-center gap-3 z-50 font-semibold group"
          title="Vào trang quản trị Admin"
        >
          <span className="text-2xl">🛠️</span>
          <span className="hidden md:inline group-hover:inline">Admin Dashboard</span>
        </Link>
      )}
    </div>
  );
};

export default HomePage;
