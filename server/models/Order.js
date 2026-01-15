import mongoose from 'mongoose';

/**
 * Order Model - Mô hình đơn hàng
 */
const orderSchema = new mongoose.Schema(
  {
    // Thông tin người đặt
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Danh sách sản phẩm
    orderItems: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
        },
        image: {
          url: String,
        },
      },
    ],

    // Thông tin giao hàng
    shippingInfo: {
      name: {
        type: String,
        required: true,
      },
      phone: {
        type: String,
        required: true,
      },
      address: {
        type: String,
        required: true,
      },
      ward: String,
      district: String,
      city: String,
      notes: String, // Ghi chú thêm
    },

    // Thông tin thanh toán
    paymentInfo: {
      method: {
        type: String,
        required: true,
        enum: ['COD', 'bank-transfer', 'vnpay', 'momo'],
        default: 'COD',
      },
      status: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending',
      },
      paidAt: Date,
      transactionId: String,
    },

    // Giá cả
    itemsPrice: {
      type: Number,
      required: true,
      default: 0,
    },
    shippingPrice: {
      type: Number,
      required: true,
      default: 0,
    },
    discountPrice: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 0,
    },

    // Trạng thái đơn hàng
    orderStatus: {
      type: String,
      enum: [
        'pending',        // Chờ xác nhận
        'confirmed',      // Đã xác nhận
        'processing',     // Đang xử lý
        'shipped',        // Đã giao cho vận chuyển
        'delivered',      // Đã giao hàng
        'cancelled',      // Đã hủy
      ],
      default: 'pending',
    },

    // Lịch sử trạng thái
    statusHistory: [
      {
        status: String,
        note: String,
        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Thời gian giao hàng
    deliveredAt: Date,
    cancelledAt: Date,
    cancelReason: String,

    // Ghi chú từ admin
    adminNote: String,
  },
  {
    timestamps: true,
  }
);

// Index
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ 'paymentInfo.status': 1 });

// Middleware: Thêm vào status history khi order status thay đổi
orderSchema.pre('save', function (next) {
  if (this.isModified('orderStatus')) {
    this.statusHistory.push({
      status: this.orderStatus,
      updatedAt: new Date(),
    });
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);

export default Order;
