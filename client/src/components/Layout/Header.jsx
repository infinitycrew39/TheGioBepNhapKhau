import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiShoppingCart, FiUser, FiSearch, FiMenu, FiX } from 'react-icons/fi';
import { logout } from '../../redux/slices/authSlice';

/**
 * Header Component - Header và Navigation
 */
const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { itemsCount } = useSelector((state) => state.cart);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const categories = [
    { name: 'Bếp Từ', slug: 'bep-tu' },
    { name: 'Bếp Gas', slug: 'bep-gas' },
    { name: 'Bếp Hồng Ngoại', slug: 'bep-hong-ngoai' },
    { name: 'Máy Hút Mùi', slug: 'may-hut-mui' },
  ];

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      {/* Top Bar */}
      <div className="bg-primary-500 text-white py-2">
        <div className="container-custom flex justify-between items-center text-sm">
          <p>🔥 Miễn phí vận chuyển cho đơn hàng trên 5.000.000đ</p>
          <div className="flex gap-4">
            <a href="tel:0123456789" className="hover:underline">
              Hotline: 0123-456-789
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container-custom py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="text-2xl font-bold text-primary-500">
              🔥 TheGioiBep<span className="text-secondary-700">NhapKhau</span>
            </div>
          </Link>

          {/* Search Bar - Desktop */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-xl"
          >
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field rounded-r-none"
            />
            <button
              type="submit"
              className="btn-primary rounded-l-none px-6"
            >
              <FiSearch size={20} />
            </button>
          </form>

          {/* Icons */}
          <div className="flex items-center gap-4">
            {/* Cart */}
            <Link
              to="/cart"
              className="relative p-2 hover:text-primary-500 transition-colors"
            >
              <FiShoppingCart size={24} />
              {itemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {itemsCount}
                </span>
              )}
            </Link>

            {/* User */}
            {isAuthenticated ? (
              <div className="relative group">
                <button className="flex items-center gap-2 p-2 hover:text-primary-500 transition-colors">
                  <FiUser size={24} />
                  <span className="hidden lg:inline">{user?.name}</span>
                </button>
                {/* Dropdown */}
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  {user?.role === 'admin' && (
                    <>
                      <Link
                        to="/admin"
                        className="block px-4 py-2 hover:bg-secondary-50 text-primary-600 font-semibold"
                      >
                        🛠️ Quản trị Admin
                      </Link>
                      <div className="border-t my-1"></div>
                    </>
                  )}
                  <Link
                    to="/profile"
                    className="block px-4 py-2 hover:bg-secondary-50"
                  >
                    Tài khoản của tôi
                  </Link>
                  <Link
                    to="/profile/orders"
                    className="block px-4 py-2 hover:bg-secondary-50"
                  >
                    Đơn hàng
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 hover:bg-secondary-50 text-red-600"
                  >
                    Đăng xuất
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden md:inline-block btn-primary"
              >
                Đăng nhập
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2"
            >
              {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Search Bar - Mobile */}
        <form onSubmit={handleSearch} className="md:hidden mt-4 flex">
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field rounded-r-none"
          />
          <button type="submit" className="btn-primary rounded-l-none px-6">
            <FiSearch size={20} />
          </button>
        </form>
      </div>

      {/* Navigation Bar */}
      <nav className="bg-secondary-50 border-t">
        <div className="container-custom">
          <ul className="hidden md:flex items-center gap-8 py-3">
            <li>
              <Link
                to="/"
                className="font-medium hover:text-primary-500 transition-colors"
              >
                Trang chủ
              </Link>
            </li>
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="font-medium hover:text-primary-500 transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/products"
                className="font-medium hover:text-primary-500 transition-colors"
              >
                Tất cả sản phẩm
              </Link>
            </li>
          </ul>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <ul className="md:hidden py-4 space-y-2">
              <li>
                <Link to="/" className="block py-2 hover:text-primary-500">
                  Trang chủ
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className="block py-2 hover:text-primary-500"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/products"
                  className="block py-2 hover:text-primary-500"
                >
                  Tất cả sản phẩm
                </Link>
              </li>
              {!isAuthenticated && (
                <li>
                  <Link to="/login" className="block py-2 text-primary-500">
                    Đăng nhập
                  </Link>
                </li>
              )}
            </ul>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
