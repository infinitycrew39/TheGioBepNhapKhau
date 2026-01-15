/**
 * Order Controller
 * Xử lý đơn hàng nhanh (Quick Order) - KHÔNG lưu database
 */

import { sendOrderEmailToAdmin, sendOrderConfirmationToCustomer } from '../services/emailService.js';

/**
 * Generate mã đơn hàng unique
 * Format: ORD-YYYYMMDD-XXXXXX
 */
const generateOrderCode = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  
  // Random 6 ký tự chữ + số
  const randomString = Math.random().toString(36).substring(2, 8).toUpperCase();
  
  return `ORD-${year}${month}${day}-${randomString}`;
};

/**
 * Validate số điện thoại Việt Nam
 */
const validatePhoneNumber = (phone) => {
  // Regex: 10-11 số, bắt đầu bằng 0
  const phoneRegex = /^0[0-9]{9,10}$/;
  return phoneRegex.test(phone);
};

/**
 * Validate email
 */
const validateEmail = (email) => {
  if (!email || email.trim() === '') return true; // Email không bắt buộc
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * @route   POST /api/orders/quick-order
 * @desc    Tạo đơn hàng nhanh (gửi email, không lưu DB)
 * @access  Public
 */
export const createQuickOrder = async (req, res) => {
  try {
    const { 
      customerName, 
      customerEmail, 
      customerPhone, 
      customerAddress, 
      products, 
      totalAmount,
      note 
    } = req.body;

    // ========================================
    // VALIDATION
    // ========================================
    
    // 1. Kiểm tra các trường bắt buộc
    if (!customerName || customerName.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập họ tên',
      });
    }

    if (!customerPhone || customerPhone.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập số điện thoại',
      });
    }

    if (!customerAddress || customerAddress.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập địa chỉ giao hàng',
      });
    }

    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Giỏ hàng không có sản phẩm',
      });
    }

    // 2. Validate số điện thoại
    if (!validatePhoneNumber(customerPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại không hợp lệ (phải có 10-11 chữ số)',
      });
    }

    // 3. Validate email (nếu có)
    if (customerEmail && !validateEmail(customerEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Email không hợp lệ',
      });
    }

    // 4. Validate products
    for (const product of products) {
      if (!product.name || !product.sku || !product.price || !product.quantity) {
        return res.status(400).json({
          success: false,
          message: 'Thông tin sản phẩm không hợp lệ',
        });
      }

      if (product.quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: `Số lượng sản phẩm "${product.name}" phải lớn hơn 0`,
        });
      }
    }

    // ========================================
    // TẠO ĐƠN HÀNG
    // ========================================
    
    // Generate mã đơn hàng
    const orderCode = generateOrderCode();
    
    // Tạo object orderData
    const orderData = {
      orderCode,
      customerName: customerName.trim(),
      customerEmail: customerEmail ? customerEmail.trim() : null,
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      products,
      totalAmount,
      note: note ? note.trim() : '',
      createdAt: new Date(),
    };

    // ========================================
    // GỬI EMAIL
    // ========================================
    
    try {
      // 1. Gửi email cho Admin (luôn gửi)
      await sendOrderEmailToAdmin(orderData);
      console.log(`✅ [${orderCode}] Email sent to Admin`);

      // 2. Gửi email cho Customer (chỉ nếu có email)
      if (orderData.customerEmail) {
        await sendOrderConfirmationToCustomer(orderData);
        console.log(`✅ [${orderCode}] Email sent to Customer: ${orderData.customerEmail}`);
      } else {
        console.log(`ℹ️ [${orderCode}] Customer email not provided, skipped customer email`);
      }

      // ========================================
      // RESPONSE SUCCESS
      // ========================================
      return res.status(200).json({
        success: true,
        message: 'Đặt hàng thành công! Chúng tôi sẽ liên hệ với bạn trong vòng 24h.',
        data: {
          orderCode,
          customerName: orderData.customerName,
          customerPhone: orderData.customerPhone,
          totalAmount: orderData.totalAmount,
          emailSentToCustomer: !!orderData.customerEmail,
        },
      });

    } catch (emailError) {
      // Nếu gửi email thất bại
      console.error(`❌ [${orderCode}] Email error:`, emailError);
      
      return res.status(500).json({
        success: false,
        message: 'Đã có lỗi xảy ra khi gửi email xác nhận. Vui lòng liên hệ hotline: 1900-xxxx',
        error: emailError.message,
      });
    }

  } catch (error) {
    console.error('❌ Create quick order error:', error);
    return res.status(500).json({
      success: false,
      message: 'Đã có lỗi xảy ra. Vui lòng thử lại sau.',
      error: error.message,
    });
  }
};
