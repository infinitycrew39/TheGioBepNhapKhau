import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import {
  fetchProducts,
  selectProducts,
  selectProductsLoading,
  selectProductsError,
  selectTotalPages,
  selectCurrentPage,
} from '../redux/slices/productSlice';
import ProductCard from '../components/Product/ProductCard';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import EmptyState from '../components/Common/EmptyState';

/**
 * Products Page - Trang danh sách sản phẩm
 * Hiển thị tất cả sản phẩm với filter, search, pagination
 */
const ProductsPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  // Selectors
  const products = useSelector(selectProducts);
  const loading = useSelector(selectProductsLoading);
  const error = useSelector(selectProductsError);
  const totalPages = useSelector(selectTotalPages);
  const currentPage = useSelector(selectCurrentPage);

  // Local state for filters
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt',
    order: searchParams.get('order') || 'desc',
    page: parseInt(searchParams.get('page') || '1'),
  });

  // Categories list
  const categories = [
    { name: 'Tất cả', value: '' },
    { name: 'Bếp Từ', value: 'bep-tu' },
    { name: 'Bếp Gas', value: 'bep-gas' },
    { name: 'Bếp Hồng Ngoại', value: 'bep-hong-ngoai' },
    { name: 'Bếp Điện', value: 'bep-dien' },
    { name: 'Máy Hút Mùi', value: 'may-hut-mui' },
    { name: 'Bếp Đôi', value: 'bep-doi' },
  ];

  // Sort options
  const sortOptions = [
    { label: 'Mới nhất', value: 'createdAt-desc' },
    { label: 'Cũ nhất', value: 'createdAt-asc' },
    { label: 'Giá thấp đến cao', value: 'price-asc' },
    { label: 'Giá cao đến thấp', value: 'price-desc' },
    { label: 'Tên A-Z', value: 'name-asc' },
    { label: 'Tên Z-A', value: 'name-desc' },
  ];

  // Fetch products when filters change
  useEffect(() => {
    console.log('ProductsPage: Fetching products with filters:', filters);
    dispatch(fetchProducts(filters));
  }, [dispatch, filters]);

  // Update URL when filters change
  useEffect(() => {
    const params = {};
    Object.keys(filters).forEach((key) => {
      if (filters[key]) {
        params[key] = filters[key];
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  // Debug: Log product data
  useEffect(() => {
    console.log('ProductsPage: Products:', products);
    console.log('ProductsPage: Loading:', loading);
    console.log('ProductsPage: Error:', error);
  }, [products, loading, error]);

  // Handle filter change
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1, // Reset to page 1 when filter changes
    }));
  };

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    // Input đã được quản lý bởi filters.search qua onChange
    // Không cần làm gì thêm, chỉ submit form
  };

  // Handle sort change
  const handleSortChange = (value) => {
    const [sortBy, order] = value.split('-');
    setFilters((prev) => ({
      ...prev,
      sortBy,
      order,
      page: 1,
    }));
  };

  // Handle page change
  const handlePageChange = (page) => {
    setFilters((prev) => ({
      ...prev,
      page,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      sortBy: 'createdAt',
      order: 'desc',
      page: 1,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
            🛒 Danh Sách Sản Phẩm
          </h1>
          <p className="text-gray-600">
            Khám phá bộ sưu tập bếp nhập khẩu cao cấp của chúng tôi
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">🔍 Bộ lọc</h2>
                {(filters.search || filters.category || filters.minPrice || filters.maxPrice) && (
                  <button
                    onClick={handleClearFilters}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Xóa hết
                  </button>
                )}
              </div>

              {/* Search */}
              <form onSubmit={handleSearch} className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tìm kiếm
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    name="search"
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    placeholder="Tên sản phẩm..."
                    className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  />
                  <button
                    type="submit"
                    className="flex-shrink-0 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium whitespace-nowrap shadow-sm"
                  >
                    Tìm
                  </button>
                </div>
              </form>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Danh mục
                </label>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => handleFilterChange('category', cat.value)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        filters.category === cat.value
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Khoảng giá (VNĐ)
                </label>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Từ"
                    value={filters.minPrice}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Đến"
                    value={filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Toolbar */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="text-gray-600">
                {loading ? (
                  'Đang tải...'
                ) : (
                  <>
                    Hiển thị <span className="font-semibold">{products.length}</span> sản phẩm
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700">Sắp xếp:</label>
                <select
                  value={`${filters.sortBy}-${filters.order}`}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <LoadingSpinner text="Đang tải sản phẩm..." />
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <div className="text-4xl mb-4">❌</div>
                <h3 className="text-lg font-semibold text-red-800 mb-2">Đã có lỗi xảy ra</h3>
                <p className="text-red-600">{error}</p>
                <button
                  onClick={() => dispatch(fetchProducts(filters))}
                  className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Thử lại
                </button>
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex justify-center items-center gap-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ← Trước
                    </button>
                    
                    {[...Array(totalPages)].map((_, index) => {
                      const page = index + 1;
                      // Show first page, last page, current page, and pages around current
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`px-4 py-2 rounded-lg ${
                              currentPage === page
                                ? 'bg-blue-600 text-white'
                                : 'border border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return <span key={page}>...</span>;
                      }
                      return null;
                    })}

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Sau →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                icon="🔍"
                title="Không tìm thấy sản phẩm"
                message="Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác"
                action={{
                  label: 'Xóa bộ lọc',
                  onClick: handleClearFilters,
                }}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
