import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

/**
 * User Model - Mô hình người dùng
 * Bao gồm khách hàng và admin
 */
const userSchema = new mongoose.Schema(
  {
    // Thông tin cơ bản
    name: {
      type: String,
      required: [true, 'Vui lòng nhập họ tên'],
      trim: true,
      maxLength: [100, 'Tên không được vượt quá 100 ký tự'],
    },
    email: {
      type: String,
      required: [true, 'Vui lòng nhập email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Email không hợp lệ',
      ],
    },
    password: {
      type: String,
      required: [true, 'Vui lòng nhập mật khẩu'],
      minLength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
      select: false, // Không trả về password khi query
    },
    phone: {
      type: String,
      trim: true,
      match: [
        /^[0-9]{10,11}$/,
        'Số điện thoại không hợp lệ (10-11 số)',
      ],
    },
    avatar: {
      public_id: String,
      url: {
        type: String,
        default: 'https://res.cloudinary.com/demo/image/upload/v1/avatar-default.png',
      },
    },

    // Địa chỉ
    addresses: [
      {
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
        ward: String, // Phường/Xã
        district: String, // Quận/Huyện
        city: String, // Tỉnh/Thành phố
        isDefault: {
          type: Boolean,
          default: false,
        },
      },
    ],

    // Phân quyền
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },

    // Trạng thái tài khoản
    isActive: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: String,
    verificationExpire: Date,

    // Reset password
    resetPasswordToken: String,
    resetPasswordExpire: Date,

    // Wishlist (danh sách yêu thích)
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],

    // Metadata
    lastLogin: Date,
    totalOrders: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index cho search và performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

// Middleware: Hash password trước khi save
userSchema.pre('save', async function (next) {
  // Chỉ hash nếu password được modify
  if (!this.isModified('password')) {
    next();
  }

  // Hash password với bcrypt
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method: So sánh password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method: Tạo JWT token
userSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    }
  );
};

// Method: Tạo reset password token
userSchema.methods.getResetPasswordToken = function () {
  // Tạo token random
  const resetToken = Math.random().toString(36).substring(2, 15) + 
                     Math.random().toString(36).substring(2, 15);

  // Hash token và lưu vào database
  this.resetPasswordToken = require('crypto')
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Set expire time (10 phút)
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

const User = mongoose.model('User', userSchema);

export default User;
