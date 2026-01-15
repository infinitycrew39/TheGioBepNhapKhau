import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  getProducts,
  deleteProduct,
  bulkDeleteProducts,
  setFilters,
  setPagination,
  setSort,
  selectProduct,
  selectAllProducts,
  clearSelection,
} from '../../../redux/slices/adminProductSlice';
import {
  FiEdit,
  FiTrash2,
  FiCopy,
  FiEye,
  FiSearch,
  FiPlus,
  FiFilter,
} from 'react-icons/fi';

const ProductList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, loading, pagination, filters, selectedProducts, sortBy, order } =
    useSelector((state) => state.adminProducts);

  const [searchInput, setSearchInput] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadProducts();
  }, [filters, pagination.page, pagination.limit, sortBy, order]);

  const loadProducts = () => {
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      search: filters.search,
      category: filters.category,
      brand: filters.brand,
      status: filters.status,
      inStock: filters.inStock,  // ← Thêm inStock filter
      sortBy,
      order,
    };
    dispatch(getProducts(params));
  };

  const handleSearch = () => {
    dispatch(setFilters({ search: searchInput }));
    dispatch(setPagination({ page: 1 }));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn chuyển sản phẩm này sang trạng thái ngừng hoạt động? (Sản phẩm sẽ không bị xóa vĩnh viễn)')) {
      await dispatch(deleteProduct(id));
      loadProducts();
    }
  };

  const handleBulkDelete = async () => {
    if (
      selectedProducts.length === 0 ||
      !window.confirm(`Bạn có chắc muốn chuyển ${selectedProducts.length} sản phẩm sang trạng thái ngừng hoạt động? (Các sản phẩm sẽ không bị xóa vĩnh viễn)`)
    ) {
      return;
    }
    await dispatch(bulkDeleteProducts(selectedProducts));
    dispatch(clearSelection());
    loadProducts();
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      dispatch(setSort({ sortBy: field, order: order === 'asc' ? 'desc' : 'asc' }));
    } else {
      dispatch(setSort({ sortBy: field, order: 'desc' }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý sản phẩm</h1>
          <p className="text-gray-600 mt-1">
            Tổng cộng {pagination.total} sản phẩm
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/products/new')}
          className="mt-4 sm:mt-0 flex items-center justify-center px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
        >
          <FiPlus className="mr-2" />
          Thêm sản phẩm
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, SKU, thương hiệu..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
            >
              <FiSearch />
            </button>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center"
          >
            <FiFilter className="mr-2" />
            Bộ lọc
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select
              value={filters.status}
              onChange={(e) => dispatch(setFilters({ status: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="active">Hoạt động</option>
              <option value="draft">Bản nháp</option>
              <option value="inactive">Ngừng hoạt động</option>
            </select>

            <select
              value={filters.inStock}
              onChange={(e) => dispatch(setFilters({ inStock: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Tất cả tồn kho</option>
              <option value="available">Còn hàng (≥ 5)</option>
              <option value="low">Sắp hết (1-4)</option>
              <option value="out">Hết hàng (0)</option>
            </select>

            <button
              onClick={() => dispatch(setFilters({ search: '', status: '', inStock: '' }))}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center justify-between">
          <span className="text-orange-800 font-medium">
            Đã chọn {selectedProducts.length} sản phẩm
          </span>
          <div className="flex gap-2">
            <button
              onClick={handleBulkDelete}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
            >
              Xóa tất cả
            </button>
            <button
              onClick={() => dispatch(clearSelection())}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
            <p className="mt-2 text-gray-600">Đang tải...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Không tìm thấy sản phẩm nào
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={
                          selectedProducts.length === products.length &&
                          products.length > 0
                        }
                        onChange={() => dispatch(selectAllProducts())}
                        className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sản phẩm
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-900"
                      onClick={() => handleSort('price')}
                    >
                      Giá {sortBy === 'price' && (order === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tồn kho
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedProducts.includes(product._id)}
                          onChange={() => dispatch(selectProduct(product._id))}
                          className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <img
                            src={product.images?.[0]?.url || '/placeholder.png'}
                            alt={product.name}
                            className="w-12 h-12 rounded object-cover"
                          />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {product.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              SKU: {product.sku}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Intl.NumberFormat('vi-VN').format(product.price)}₫
                        </div>
                        {product.salePrice && (
                          <div className="text-xs text-green-600">
                            Giảm {product.discountPercent}%
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`text-sm ${
                            product.stock === 0
                              ? 'text-red-600'
                              : product.stock <= product.lowStockThreshold
                              ? 'text-amber-600'
                              : 'text-green-600'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            product.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : product.status === 'draft'
                              ? 'bg-gray-100 text-gray-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {product.status === 'active'
                            ? 'Hoạt động'
                            : product.status === 'draft'
                            ? 'Bản nháp'
                            : 'Ngừng hoạt động'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/products/${product.slug}`)}
                            className="text-gray-600 hover:text-gray-900"
                            title="Xem"
                          >
                            <FiEye size={18} />
                          </button>
                          <button
                            onClick={() =>
                              navigate(`/admin/products/${product._id}/edit`)
                            }
                            className="text-blue-600 hover:text-blue-900"
                            title="Sửa"
                          >
                            <FiEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(product._id)}
                            className="text-red-600 hover:text-red-900"
                            title="Xóa"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() =>
                    dispatch(setPagination({ page: pagination.page - 1 }))
                  }
                  disabled={pagination.page === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Trước
                </button>
                <button
                  onClick={() =>
                    dispatch(setPagination({ page: pagination.page + 1 }))
                  }
                  disabled={pagination.page >= pagination.pages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sau
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Hiển thị{' '}
                    <span className="font-medium">
                      {(pagination.page - 1) * pagination.limit + 1}
                    </span>{' '}
                    đến{' '}
                    <span className="font-medium">
                      {Math.min(
                        pagination.page * pagination.limit,
                        pagination.total
                      )}
                    </span>{' '}
                    trong <span className="font-medium">{pagination.total}</span>{' '}
                    sản phẩm
                  </p>
                </div>
                <div className="flex gap-2">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => dispatch(setPagination({ page }))}
                        className={`px-3 py-1 rounded ${
                          page === pagination.page
                            ? 'bg-orange-500 text-white'
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProductList;
