import express from 'express';
import {
  getCategories,
  getCategoryBySlug,
} from '../controllers/categoryController.js';

const router = express.Router();

// Public routes
router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

export default router;
