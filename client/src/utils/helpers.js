/**
 * Format số tiền VND
 * @param {number} amount - Số tiền cần format
 * @returns {string} - Số tiền đã format (VD: 5.000.000đ)
 */
export const formatPrice = (amount) => {
  if (!amount) return '0đ';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

/**
 * Format ngày tháng
 * @param {string|Date} date - Ngày cần format
 * @returns {string} - Ngày đã format (VD: 14/01/2026)
 */
export const formatDate = (date) => {
  if (!date) return '';
  return new Intl.DateTimeFormat('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(date));
};

/**
 * Format datetime
 * @param {string|Date} date - Ngày giờ cần format
 * @returns {string} - Ngày giờ đã format (VD: 14/01/2026 15:30)
 */
export const formatDateTime = (date) => {
  if (!date) return '';
  return new Intl.DateTimeFormat('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

/**
 * Truncate text
 * @param {string} text - Text cần cắt
 * @param {number} maxLength - Độ dài tối đa
 * @returns {string} - Text đã cắt
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Generate slug from string
 * @param {string} text - Text cần tạo slug
 * @returns {string} - Slug
 */
export const generateSlug = (text) => {
  if (!text) return '';
  
  // Remove Vietnamese accents
  const from = 'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
  const to = 'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd';
  
  for (let i = 0; i < from.length; i++) {
    text = text.replace(new RegExp(from[i], 'g'), to[i]);
  }
  
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

/**
 * Calculate discount percentage
 * @param {number} originalPrice - Giá gốc
 * @param {number} salePrice - Giá sale
 * @returns {number} - Phần trăm giảm giá
 */
export const calculateDiscount = (originalPrice, salePrice) => {
  if (!originalPrice || !salePrice || originalPrice <= salePrice) return 0;
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
};

/**
 * Get category name in Vietnamese
 * @param {string} slug - Category slug
 * @returns {string} - Category name
 */
export const getCategoryName = (slug) => {
  const categories = {
    'bep-tu': 'Bếp Từ',
    'bep-gas': 'Bếp Gas',
    'bep-hong-ngoai': 'Bếp Hồng Ngoại',
    'bep-dien': 'Bếp Điện',
    'bep-doi': 'Bếp Đôi',
    'may-hut-mui': 'Máy Hút Mùi',
    'phu-kien': 'Phụ Kiện',
  };
  return categories[slug] || slug;
};

/**
 * Get order status name in Vietnamese
 * @param {string} status - Order status
 * @returns {string} - Status name
 */
export const getOrderStatusName = (status) => {
  const statuses = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    processing: 'Đang xử lý',
    shipped: 'Đang giao hàng',
    delivered: 'Đã giao hàng',
    cancelled: 'Đã hủy',
  };
  return statuses[status] || status;
};

/**
 * Get payment status name in Vietnamese
 * @param {string} status - Payment status
 * @returns {string} - Status name
 */
export const getPaymentStatusName = (status) => {
  const statuses = {
    pending: 'Chờ thanh toán',
    paid: 'Đã thanh toán',
    failed: 'Thanh toán thất bại',
  };
  return statuses[status] || status;
};

/**
 * Validate email
 * @param {string} email - Email cần validate
 * @returns {boolean} - Valid hay không
 */
export const isValidEmail = (email) => {
  const regex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return regex.test(email);
};

/**
 * Validate phone number (Vietnamese)
 * @param {string} phone - Phone number cần validate
 * @returns {boolean} - Valid hay không
 */
export const isValidPhone = (phone) => {
  const regex = /^[0-9]{10,11}$/;
  return regex.test(phone);
};

/**
 * Debounce function
 * @param {Function} func - Function cần debounce
 * @param {number} wait - Thời gian chờ (ms)
 * @returns {Function} - Debounced function
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
