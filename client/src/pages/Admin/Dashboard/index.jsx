import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProductStats } from '../../../redux/slices/adminProductSlice';
import {
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiAlertTriangle,
} from 'react-icons/fi';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { stats } = useSelector((state) => state.adminProducts);

  useEffect(() => {
    dispatch(getProductStats());
  }, [dispatch]);

  const statsCards = [
    {
      title: 'Tổng sản phẩm',
      value: stats?.totalProducts || 0,
      icon: FiPackage,
      color: 'bg-blue-500',
      change: '+12%',
      isIncrease: true,
    },
    {
      title: 'Đang bán',
      value: stats?.publishedProducts || 0,
      icon: FiShoppingCart,
      color: 'bg-green-500',
      change: '+8%',
      isIncrease: true,
    },
    {
      title: 'Hết hàng',
      value: stats?.outOfStock || 0,
      icon: FiAlertTriangle,
      color: 'bg-red-500',
      change: '-5%',
      isIncrease: false,
    },
    {
      title: 'Giá trị tồn kho',
      value: new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
      }).format(stats?.totalInventoryValue || 0),
      icon: FiDollarSign,
      color: 'bg-orange-500',
      change: '+15%',
      isIncrease: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Chào mừng quay trở lại! Đây là tổng quan hệ thống.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="text-white" size={24} />
              </div>
              <div
                className={`flex items-center text-sm font-medium ${
                  stat.isIncrease ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {stat.isIncrease ? (
                  <FiTrendingUp size={16} />
                ) : (
                  <FiTrendingDown size={16} />
                )}
                <span className="ml-1">{stat.change}</span>
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">{stat.title}</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alert */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Cảnh báo tồn kho
            </h2>
            <span className="bg-red-100 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-full">
              {stats?.lowStock || 0} sản phẩm
            </span>
          </div>
          <div className="space-y-3">
            {stats?.lowStock > 0 ? (
              <div className="flex items-center text-amber-600">
                <FiAlertTriangle className="mr-2" />
                <span className="text-sm">
                  Có {stats.lowStock} sản phẩm sắp hết hàng
                </span>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                Tất cả sản phẩm đều có tồn kho ổn định
              </p>
            )}
          </div>
        </div>

        {/* Draft Products */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Sản phẩm nháp
            </h2>
            <span className="bg-gray-100 text-gray-600 text-xs font-semibold px-2.5 py-1 rounded-full">
              {stats?.draftProducts || 0} sản phẩm
            </span>
          </div>
          <p className="text-gray-500 text-sm">
            Bạn có {stats?.draftProducts || 0} sản phẩm chưa xuất bản
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Thao tác nhanh
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => (window.location.href = '/admin/products/new')}
            className="flex items-center justify-center px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
          >
            <FiPackage className="mr-2" />
            Thêm sản phẩm mới
          </button>
          <button
            onClick={() => (window.location.href = '/admin/products')}
            className="flex items-center justify-center px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
          >
            <FiShoppingCart className="mr-2" />
            Quản lý sản phẩm
          </button>
          <button
            onClick={() => (window.location.href = '/admin/reports')}
            className="flex items-center justify-center px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
          >
            <FiTrendingUp className="mr-2" />
            Xem báo cáo
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
