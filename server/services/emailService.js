/**
 * Email Service
 * Gửi email đơn hàng cho Admin và Khách hàng
 */

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Tạo transporter cho Nodemailer
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

/**
 * Format số tiền theo VND
 */
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

/**
 * Format ngày giờ theo múi giờ Việt Nam
 */
const formatDateTime = (date) => {
  return new Intl.DateTimeFormat('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
};

/**
 * Template Email cho Admin
 */
const getAdminEmailTemplate = (orderData) => {
  const { orderCode, customerName, customerEmail, customerPhone, customerAddress, products, totalAmount, note, createdAt } = orderData;

  const productsHTML = products.map(product => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${product.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: center;">${product.sku}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: right;">${formatCurrency(product.price)}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: center;">${product.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: right; font-weight: bold;">${formatCurrency(product.price * product.quantity)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Đơn hàng mới</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">🛒 ĐƠN HÀNG MỚI</h1>
        <p style="margin: 10px 0 0; font-size: 16px;">Mã đơn hàng: <strong>${orderCode}</strong></p>
      </div>

      <!-- Body -->
      <div style="background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
        
        <!-- Thông tin đơn hàng -->
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #667eea;">
          <h2 style="color: #667eea; margin-top: 0; font-size: 20px;">📦 THÔNG TIN ĐƠN HÀNG</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; width: 150px; color: #666;">Mã đơn hàng:</td>
              <td style="padding: 8px 0; font-weight: bold;">${orderCode}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Thời gian:</td>
              <td style="padding: 8px 0;">${formatDateTime(createdAt)}</td>
            </tr>
          </table>
        </div>

        <!-- Thông tin khách hàng -->
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #764ba2;">
          <h2 style="color: #764ba2; margin-top: 0; font-size: 20px;">👤 THÔNG TIN KHÁCH HÀNG</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; width: 150px; color: #666;">Họ tên:</td>
              <td style="padding: 8px 0; font-weight: bold;">${customerName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Email:</td>
              <td style="padding: 8px 0;">${customerEmail || '<em style="color: #999;">Không cung cấp</em>'}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Số điện thoại:</td>
              <td style="padding: 8px 0; font-weight: bold; color: #667eea;">${customerPhone}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666; vertical-align: top;">Địa chỉ:</td>
              <td style="padding: 8px 0;">${customerAddress}</td>
            </tr>
            ${note ? `
            <tr>
              <td style="padding: 8px 0; color: #666; vertical-align: top;">Ghi chú:</td>
              <td style="padding: 8px 0; font-style: italic; color: #ff6b6b;">${note}</td>
            </tr>
            ` : ''}
          </table>
        </div>

        <!-- Chi tiết sản phẩm -->
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #51cf66;">
          <h2 style="color: #51cf66; margin-top: 0; font-size: 20px;">🛒 CHI TIẾT SẢN PHẨM</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <thead>
              <tr style="background: #f1f3f5;">
                <th style="padding: 12px 10px; text-align: left; border-bottom: 2px solid #dee2e6;">Tên sản phẩm</th>
                <th style="padding: 12px 10px; text-align: center; border-bottom: 2px solid #dee2e6;">Mã SKU</th>
                <th style="padding: 12px 10px; text-align: right; border-bottom: 2px solid #dee2e6;">Đơn giá</th>
                <th style="padding: 12px 10px; text-align: center; border-bottom: 2px solid #dee2e6;">SL</th>
                <th style="padding: 12px 10px; text-align: right; border-bottom: 2px solid #dee2e6;">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              ${productsHTML}
            </tbody>
          </table>
        </div>

        <!-- Tổng tiền -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; text-align: center;">
          <p style="margin: 0; font-size: 16px;">Tổng cộng</p>
          <h2 style="margin: 10px 0 0; font-size: 32px;">${formatCurrency(totalAmount)}</h2>
        </div>

      </div>

      <!-- Footer -->
      <div style="background: #f1f3f5; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0; border-top: none;">
        <p style="margin: 0; color: #666; font-size: 14px;">
          📧 Email được gửi tự động từ hệ thống TheGioiBepNhapKhau<br>
          🌐 Website: <a href="http://localhost:5173" style="color: #667eea; text-decoration: none;">thegioibepnhapkhau.com</a>
        </p>
      </div>

    </body>
    </html>
  `;
};

/**
 * Template Email xác nhận cho Khách hàng
 */
const getCustomerEmailTemplate = (orderData) => {
  const { orderCode, customerName, customerPhone, customerAddress, products, totalAmount, note, createdAt } = orderData;

  const productsHTML = products.map(product => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">
        <strong>${product.name}</strong><br>
        <span style="color: #666; font-size: 13px;">Mã SKU: ${product.sku}</span>
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: center;">${product.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: right;">${formatCurrency(product.price)}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: right; font-weight: bold;">${formatCurrency(product.price * product.quantity)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Xác nhận đơn hàng</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">✅ XÁC NHẬN ĐƠN HÀNG</h1>
        <p style="margin: 10px 0 0; font-size: 16px;">Mã đơn hàng: <strong>${orderCode}</strong></p>
      </div>

      <!-- Body -->
      <div style="background: #f9f9f9; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
        
        <!-- Greeting -->
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <p style="margin: 0; font-size: 16px;">Xin chào <strong style="color: #667eea;">${customerName}</strong>,</p>
          <p style="margin: 15px 0 0;">Cảm ơn bạn đã đặt hàng tại <strong>TheGioiBepNhapKhau</strong>! 🎉</p>
          <p style="margin: 10px 0 0; color: #666;">Chúng tôi đã nhận được đơn hàng của bạn và sẽ liên hệ trong vòng <strong style="color: #51cf66;">24 giờ</strong> để xác nhận.</p>
        </div>

        <!-- Thông tin đơn hàng -->
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #667eea;">
          <h2 style="color: #667eea; margin-top: 0; font-size: 18px;">📦 THÔNG TIN ĐƠN HÀNG CỦA BẠN</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; width: 140px; color: #666;">Mã đơn hàng:</td>
              <td style="padding: 8px 0; font-weight: bold; color: #667eea;">${orderCode}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Trạng thái:</td>
              <td style="padding: 8px 0;"><span style="background: #fff3cd; color: #856404; padding: 4px 12px; border-radius: 20px; font-size: 13px;">⏳ Chờ xác nhận</span></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Thời gian đặt:</td>
              <td style="padding: 8px 0;">${formatDateTime(createdAt)}</td>
            </tr>
          </table>
        </div>

        <!-- Sản phẩm đã đặt -->
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #51cf66;">
          <h2 style="color: #51cf66; margin-top: 0; font-size: 18px;">🛒 SẢN PHẨM ĐÃ ĐẶT</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <thead>
              <tr style="background: #f1f3f5;">
                <th style="padding: 12px 10px; text-align: left; border-bottom: 2px solid #dee2e6;">Sản phẩm</th>
                <th style="padding: 12px 10px; text-align: center; border-bottom: 2px solid #dee2e6; width: 80px;">SL</th>
                <th style="padding: 12px 10px; text-align: right; border-bottom: 2px solid #dee2e6; width: 120px;">Đơn giá</th>
                <th style="padding: 12px 10px; text-align: right; border-bottom: 2px solid #dee2e6; width: 130px;">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              ${productsHTML}
            </tbody>
          </table>
        </div>

        <!-- Thông tin giao hàng -->
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #764ba2;">
          <h2 style="color: #764ba2; margin-top: 0; font-size: 18px;">📍 THÔNG TIN GIAO HÀNG</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; width: 140px; color: #666;">Người nhận:</td>
              <td style="padding: 8px 0; font-weight: bold;">${customerName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Số điện thoại:</td>
              <td style="padding: 8px 0; font-weight: bold;">${customerPhone}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666; vertical-align: top;">Địa chỉ:</td>
              <td style="padding: 8px 0;">${customerAddress}</td>
            </tr>
            ${note ? `
            <tr>
              <td style="padding: 8px 0; color: #666; vertical-align: top;">Ghi chú:</td>
              <td style="padding: 8px 0; font-style: italic; color: #666;">${note}</td>
            </tr>
            ` : ''}
          </table>
        </div>

        <!-- Tổng tiền -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
          <p style="margin: 0; font-size: 16px;">Tổng cộng</p>
          <h2 style="margin: 10px 0 0; font-size: 32px;">${formatCurrency(totalAmount)}</h2>
        </div>

        <!-- Liên hệ -->
        <div style="background: #fff9e6; border: 1px solid #ffe066; padding: 20px; border-radius: 8px; text-align: center;">
          <p style="margin: 0; color: #666; font-size: 15px;">
            📞 Hotline hỗ trợ: <strong style="color: #667eea;">1900-xxxx</strong><br>
            📧 Email: <strong>support@thegioibepnhapkhau.com</strong><br>
            🌐 Website: <a href="http://localhost:5173" style="color: #667eea; text-decoration: none;">thegioibepnhapkhau.com</a>
          </p>
        </div>

      </div>

      <!-- Footer -->
      <div style="background: #f1f3f5; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0; border-top: none;">
        <p style="margin: 0; color: #666; font-size: 13px;">
          Cảm ơn bạn đã tin tưởng và lựa chọn TheGioiBepNhapKhau! ❤️<br>
          <em style="font-size: 12px; color: #999;">Email này được gửi tự động, vui lòng không trả lời email này.</em>
        </p>
      </div>

    </body>
    </html>
  `;
};

/**
 * Gửi email đơn hàng cho Admin
 */
export const sendOrderEmailToAdmin = async (orderData) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: process.env.ADMIN_EMAIL,
      subject: `[ĐƠN HÀNG MỚI] Mã: ${orderData.orderCode}`,
      html: getAdminEmailTemplate(orderData),
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent to Admin:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email to Admin:', error);
    throw new Error('Không thể gửi email cho Admin');
  }
};

/**
 * Gửi email xác nhận cho Khách hàng
 */
export const sendOrderConfirmationToCustomer = async (orderData) => {
  try {
    if (!orderData.customerEmail || orderData.customerEmail.trim() === '') {
      console.log('ℹ️ Customer email not provided, skipping customer email');
      return { success: true, skipped: true };
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: orderData.customerEmail,
      subject: `[XÁC NHẬN ĐƠN HÀNG] Mã: ${orderData.orderCode}`,
      html: getCustomerEmailTemplate(orderData),
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent to Customer:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email to Customer:', error);
    throw new Error('Không thể gửi email xác nhận cho khách hàng');
  }
};
