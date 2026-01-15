import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware: Xác thực JWT token
 * Protect routes - chỉ cho phép user đã đăng nhập
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    // Lấy token từ header hoặc cookie
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.token) {
      token = req.cookies.token;
    }

    // Kiểm tra token có tồn tại
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập để truy cập',
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Lấy thông tin user từ database (không lấy password)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Người dùng không tồn tại',
        });
      }

      // Kiểm tra tài khoản có bị khóa không
      if (!req.user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Tài khoản đã bị khóa',
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token không hợp lệ hoặc đã hết hạn',
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Lỗi xác thực',
      error: error.message,
    });
  }
};

/**
 * Middleware: Phân quyền theo role
 * @param  {...string} roles - Các role được phép truy cập
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Vai trò ${req.user.role} không có quyền truy cập`,
      });
    }
    next();
  };
};

/**
 * Middleware: Chỉ cho phép admin truy cập
 */
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Chỉ admin mới có quyền truy cập',
    });
  }
};

/**
 * Middleware: Optional auth - không bắt buộc đăng nhập
 * Nếu có token thì attach user vào req, không có thì skip
 */
export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.token) {
      token = req.cookies.token;
    }

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
      } catch (error) {
        // Token invalid, skip và continue
        req.user = null;
      }
    }

    next();
  } catch (error) {
    next();
  }
};
