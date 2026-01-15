/**
 * Application Constants
 */

// API Base URL
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// App Info
export const APP_NAME = 'TheGioiBepNhapKhau';
export const APP_DESCRIPTION = 'Chuyên cung cấp bếp từ, bếp gas, bếp hồng ngoại cao cấp nhập khẩu chính hãng';

// Categories
export const CATEGORIES = [
  { slug: 'bep-tu', name: 'Bếp Từ', icon: '🔥' },
  { slug: 'bep-gas', name: 'Bếp Gas', icon: '🔥' },
  { slug: 'bep-hong-ngoai', name: 'Bếp Hồng Ngoại', icon: '🔥' },
  { slug: 'bep-dien', name: 'Bếp Điện', icon: '⚡' },
  { slug: 'bep-doi', name: 'Bếp Đôi', icon: '🔥🔥' },
  { slug: 'may-hut-mui', name: 'Máy Hút Mùi', icon: '💨' },
  { slug: 'phu-kien', name: 'Phụ Kiện', icon: '🔧' },
];

// Brands
export const BRANDS = [
  'Bosch',
  'Electrolux',
  'Rinnai',
  'Sunhouse',
  'Kangaroo',
  'Bluestar',
  'Malloca',
  'Teka',
  'Hafele',
  'Other',
];

// Price Ranges (VND)
export const PRICE_RANGES = [
  { label: 'Dưới 2 triệu', min: 0, max: 2000000 },
  { label: '2 - 5 triệu', min: 2000000, max: 5000000 },
  { label: '5 - 10 triệu', min: 5000000, max: 10000000 },
  { label: '10 - 20 triệu', min: 10000000, max: 20000000 },
  { label: 'Trên 20 triệu', min: 20000000, max: 100000000 },
];

// Sort Options
export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá thấp đến cao' },
  { value: 'price-desc', label: 'Giá cao đến thấp' },
  { value: 'soldCount', label: 'Bán chạy nhất' },
  { value: 'ratings', label: 'Đánh giá cao nhất' },
];

// Order Status
export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.PENDING]: 'Chờ xác nhận',
  [ORDER_STATUS.CONFIRMED]: 'Đã xác nhận',
  [ORDER_STATUS.PROCESSING]: 'Đang xử lý',
  [ORDER_STATUS.SHIPPED]: 'Đang giao hàng',
  [ORDER_STATUS.DELIVERED]: 'Đã giao hàng',
  [ORDER_STATUS.CANCELLED]: 'Đã hủy',
};

export const ORDER_STATUS_COLORS = {
  [ORDER_STATUS.PENDING]: 'bg-yellow-100 text-yellow-700',
  [ORDER_STATUS.CONFIRMED]: 'bg-blue-100 text-blue-700',
  [ORDER_STATUS.PROCESSING]: 'bg-purple-100 text-purple-700',
  [ORDER_STATUS.SHIPPED]: 'bg-indigo-100 text-indigo-700',
  [ORDER_STATUS.DELIVERED]: 'bg-green-100 text-green-700',
  [ORDER_STATUS.CANCELLED]: 'bg-red-100 text-red-700',
};

// Payment Methods
export const PAYMENT_METHODS = [
  { value: 'COD', label: 'Thanh toán khi nhận hàng (COD)', icon: '💵' },
  { value: 'bank-transfer', label: 'Chuyển khoản ngân hàng', icon: '🏦' },
  { value: 'vnpay', label: 'VNPAY', icon: '💳', disabled: true },
  { value: 'momo', label: 'Ví MoMo', icon: '📱', disabled: true },
];

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
};

// Shipping Fee
export const SHIPPING_FEE = {
  FREE_THRESHOLD: 5000000, // Miễn phí ship cho đơn trên 5 triệu
  DEFAULT_FEE: 30000, // Phí ship mặc định 30k
};

// Pagination
export const ITEMS_PER_PAGE = 12;

// Image Upload
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

// Validation
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 6,
  NAME_MAX_LENGTH: 100,
  PHONE_PATTERN: /^[0-9]{10,11}$/,
  EMAIL_PATTERN: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
};

// Local Storage Keys
export const STORAGE_KEYS = {
  USER: 'user',
  TOKEN: 'token',
  CART: 'cart',
  WISHLIST: 'wishlist',
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  PROFILE: '/auth/profile',
  UPDATE_PROFILE: '/auth/profile',
  CHANGE_PASSWORD: '/auth/change-password',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',

  // Products
  PRODUCTS: '/products',
  PRODUCT_DETAIL: (id) => `/products/${id}`,
  PRODUCT_REVIEWS: (id) => `/products/${id}/reviews`,

  // Orders
  ORDERS: '/orders',
  ORDER_DETAIL: (id) => `/orders/${id}`,
  CANCEL_ORDER: (id) => `/orders/${id}/cancel`,

  // Cart
  CART: '/cart',

  // Wishlist
  WISHLIST: '/wishlist',

  // Admin
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_PRODUCT_DETAIL: (id) => `/admin/products/${id}`,
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_ORDER_DETAIL: (id) => `/admin/orders/${id}`,
  ADMIN_USERS: '/admin/users',
  ADMIN_STATS: '/admin/stats',
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.',
  UNAUTHORIZED: 'Vui lòng đăng nhập để tiếp tục.',
  FORBIDDEN: 'Bạn không có quyền truy cập.',
  NOT_FOUND: 'Không tìm thấy dữ liệu.',
  SERVER_ERROR: 'Có lỗi xảy ra. Vui lòng thử lại sau.',
  VALIDATION_ERROR: 'Dữ liệu không hợp lệ.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN: 'Đăng nhập thành công!',
  REGISTER: 'Đăng ký thành công!',
  LOGOUT: 'Đăng xuất thành công!',
  ADD_TO_CART: 'Đã thêm vào giỏ hàng!',
  UPDATE_CART: 'Đã cập nhật giỏ hàng!',
  REMOVE_FROM_CART: 'Đã xóa khỏi giỏ hàng!',
  ORDER_SUCCESS: 'Đặt hàng thành công!',
  UPDATE_PROFILE: 'Cập nhật thông tin thành công!',
  CHANGE_PASSWORD: 'Đổi mật khẩu thành công!',
};

// Social Links
export const SOCIAL_LINKS = {
  FACEBOOK: 'https://facebook.com/thegioibepnhapkhau',
  INSTAGRAM: 'https://instagram.com/thegioibepnhapkhau',
  YOUTUBE: 'https://youtube.com/thegioibepnhapkhau',
};

// Contact Info
export const CONTACT_INFO = {
  PHONE: '0123-456-789',
  EMAIL: 'support@thegioibepnhapkhau.com',
  ADDRESS: '123 Đường ABC, Quận 1, TP.HCM',
};
