import axios from 'axios';

/**
 * Axios Instance Configuration
 * Cấu hình base URL và interceptors
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Request interceptor - Thêm token vào header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Xử lý lỗi chung
api.interceptors.response.use(
  (response) => {
    return response.data; // Trả về data trực tiếp
  },
  (error) => {
    // Xử lý lỗi
    if (error.response) {
      // Server trả về lỗi
      const { status, data } = error.response;

      if (status === 401) {
        // Unauthorized - Token hết hạn hoặc không hợp lệ
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }

      return Promise.reject(data.message || 'Có lỗi xảy ra');
    } else if (error.request) {
      // Request được gửi nhưng không nhận được response
      return Promise.reject('Không thể kết nối đến server');
    } else {
      // Lỗi khác
      return Promise.reject(error.message);
    }
  }
);

export default api;

// ==================== PRODUCT APIs ====================

/**
 * Lấy danh sách sản phẩm với filters, search, pagination
 * @param {Object} params - Query parameters (page, limit, search, category, brand, minPrice, maxPrice, sort)
 * @returns {Promise}
 */
export const getProducts = (params = {}) => {
  return api.get('/products', { params });
};

/**
 * Lấy sản phẩm nổi bật
 * @param {number} limit - Số lượng sản phẩm
 * @returns {Promise}
 */
export const getFeaturedProducts = (limit = 8) => {
  return api.get('/products/featured', { params: { limit } });
};

/**
 * Lấy sản phẩm mới về
 * @param {number} limit - Số lượng sản phẩm
 * @returns {Promise}
 */
export const getNewArrivals = (limit = 8) => {
  return api.get('/products/new-arrivals', { params: { limit } });
};

/**
 * Lấy sản phẩm bán chạy
 * @param {number} limit - Số lượng sản phẩm
 * @returns {Promise}
 */
export const getBestSellers = (limit = 8) => {
  return api.get('/products/best-sellers', { params: { limit } });
};

/**
 * Lấy chi tiết sản phẩm theo ID hoặc slug
 * @param {string} idOrSlug - Product ID hoặc slug
 * @returns {Promise}
 */
export const getProductBySlug = (idOrSlug) => {
  return api.get(`/products/${idOrSlug}`);
};

/**
 * Lấy sản phẩm liên quan
 * @param {string} productId - Product ID
 * @param {number} limit - Số lượng sản phẩm
 * @returns {Promise}
 */
export const getRelatedProducts = (productId, limit = 4) => {
  return api.get(`/products/${productId}/related`, { params: { limit } });
};

// ==================== AUTH APIs (sẽ implement sau) ====================

/**
 * Đăng ký tài khoản mới
 */
export const register = (userData) => {
  return api.post('/auth/register', userData);
};

/**
 * Đăng nhập
 */
export const login = (credentials) => {
  return api.post('/auth/login', credentials);
};

/**
 * Đăng xuất
 */
export const logout = () => {
  return api.post('/auth/logout');
};

/**
 * Lấy thông tin user hiện tại
 */
export const getCurrentUser = () => {
  return api.get('/auth/me');
};

/**
 * Cập nhật thông tin profile
 */
export const updateProfile = (userData) => {
  return api.put('/auth/profile', userData);
};

/**
 * Thay đổi mật khẩu
 */
export const changePassword = (passwordData) => {
  return api.put('/auth/change-password', passwordData);
};

// ==================== CATEGORY APIs ====================

/**
 * Lấy danh sách tất cả danh mục
 */
export const getCategories = () => {
  return api.get('/categories');
};

/**
 * Lấy danh mục theo slug
 */
export const getCategoryBySlug = (slug) => {
  return api.get(`/categories/${slug}`);
};
