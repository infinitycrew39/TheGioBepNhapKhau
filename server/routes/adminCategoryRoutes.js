import express from 'express';
import {
  getAdminCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  updateCategoryProductCount,
  updateAllCategoryProductCounts,
} from '../controllers/categoryController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Protect all routes - require admin
router.use(protect, admin);

// Bulk operation
router.patch('/update-all-counts', updateAllCategoryProductCounts);

// CRUD routes
router.route('/')
  .get(getAdminCategories)
  .post(createCategory);

router.route('/:id')
  .get(getCategoryById)
  .put(updateCategory)
  .delete(deleteCategory);

// Update product count
router.patch('/:id/update-count', updateCategoryProductCount);

export default router;
