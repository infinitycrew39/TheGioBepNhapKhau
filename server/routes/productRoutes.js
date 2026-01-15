import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getBestSellers,
  getNewArrivals,
  addProductReview,
  getRelatedProducts,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

/**
 * Public Routes
 */

// @route   GET /api/products
// @desc    Lấy danh sách sản phẩm (có filter, search, pagination)
// @access  Public
router.get('/', getProducts);

// @route   GET /api/products/featured
// @desc    Lấy sản phẩm nổi bật
// @access  Public
router.get('/featured', getFeaturedProducts);

// @route   GET /api/products/best-sellers
// @desc    Lấy sản phẩm bán chạy
// @access  Public
router.get('/best-sellers', getBestSellers);

// @route   GET /api/products/new-arrivals
// @desc    Lấy sản phẩm mới về
// @access  Public
router.get('/new-arrivals', getNewArrivals);

// IMPORTANT: Các route với :id phải đặt sau các route cụ thể
// Nếu đặt trước sẽ match "featured", "best-sellers" như là id

// @route   GET /api/products/:id
// @desc    Lấy chi tiết 1 sản phẩm (by ID or slug)
// @access  Public
router.get('/:id', getProductById);

// @route   GET /api/products/:id/related
// @desc    Lấy sản phẩm liên quan
// @access  Public
router.get('/:id/related', getRelatedProducts);

/**
 * Protected Routes (User)
 */

// @route   POST /api/products/:id/reviews
// @desc    Thêm review cho sản phẩm
// @access  Private
router.post('/:id/reviews', protect, addProductReview);

/**
 * Admin Routes
 */

// @route   POST /api/products
// @desc    Tạo sản phẩm mới
// @access  Private/Admin
router.post('/', protect, authorize('admin'), createProduct);

// @route   PUT /api/products/:id
// @desc    Cập nhật sản phẩm
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), updateProduct);

// @route   DELETE /api/products/:id
// @desc    Xóa sản phẩm
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
