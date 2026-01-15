import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiStar,
  FiTag,
  FiSettings,
  FiFileText,
  FiBarChart2,
  FiX,
} from 'react-icons/fi';

const AdminSidebar = ({ isOpen, setIsOpen }) => {
  const menuItems = [
    {
      title: 'Dashboard',
      icon: FiHome,
      path: '/admin',
      exact: true,
    },
    {
      title: 'Sản phẩm',
      icon: FiPackage,
      path: '/admin/products',
    },
    {
      title: 'Đơn hàng',
      icon: FiShoppingCart,
      path: '/admin/orders',
    },
    {
      title: 'Khách hàng',
      icon: FiUsers,
      path: '/admin/customers',
    },
    {
      title: 'Đánh giá',
      icon: FiStar,
      path: '/admin/reviews',
    },
    {
      title: 'Danh mục',
      icon: FiTag,
      path: '/admin/categories',
    },
    {
      title: 'Báo cáo',
      icon: FiBarChart2,
      path: '/admin/reports',
    },
    {
      title: 'Nội dung',
      icon: FiFileText,
      path: '/admin/content',
    },
    {
      title: 'Cài đặt',
      icon: FiSettings,
      path: '/admin/settings',
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-gray-900 text-white z-50 transition-all duration-300 ${
          isOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800">
          {isOpen ? (
            <>
              <h1 className="text-xl font-bold text-orange-500">
                Admin Panel
              </h1>
              <button
                onClick={() => setIsOpen(false)}
                className="lg:hidden text-gray-400 hover:text-white"
              >
                <FiX size={24} />
              </button>
            </>
          ) : (
            <div className="text-2xl font-bold text-orange-500 mx-auto">A</div>
          )}
        </div>

        {/* Navigation */}
        <nav className="mt-6">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 transition-colors ${
                  isActive
                    ? 'bg-orange-600 text-white'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <item.icon size={20} className="flex-shrink-0" />
              {isOpen && (
                <span className="ml-3 whitespace-nowrap">{item.title}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {isOpen && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
            <p className="text-xs text-gray-500 text-center">
              © 2026 TheGioiBepNhapKhau
            </p>
          </div>
        )}
      </aside>
    </>
  );
};

export default AdminSidebar;
