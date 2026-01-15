/**
 * Order Routes
 * Routes cho đơn hàng nhanh (Quick Order)
 */

import express from 'express';
import { createQuickOrder } from '../controllers/orderController.js';

const router = express.Router();

/**
 * @route   POST /api/orders/quick-order
 * @desc    Tạo đơn hàng nhanh (gửi email, không lưu DB)
 * @access  Public
 */
router.post('/quick-order', createQuickOrder);

export default router;
