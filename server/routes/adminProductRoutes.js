import express from 'express';
import {
  getAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteMultipleProducts,
  toggleProductFeatured,
  updateProductStock,
  getProductStats,
} from '../controllers/adminProductController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Protect all routes - require admin
router.use(protect, admin);

// Stats route (must be before /:id)
router.get('/stats', getProductStats);

// Bulk operations
router.delete('/bulk-delete', deleteMultipleProducts);

// CRUD routes
router.route('/')
  .get(getAdminProducts)
  .post(createProduct);

router.route('/:id')
  .get(getAdminProductById)
  .put(updateProduct)
  .delete(deleteProduct);

// Additional routes
router.patch('/:id/featured', toggleProductFeatured);
router.patch('/:id/stock', updateProductStock);

export default router;
