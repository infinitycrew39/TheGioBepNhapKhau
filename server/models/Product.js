import mongoose from 'mongoose';

/**
 * Product Model - Mô hình sản phẩm
 * Dành cho bếp từ, bếp gas, bếp hồng ngoại, etc.
 */
const productSchema = new mongoose.Schema(
  {
    // Thông tin cơ bản
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên sản phẩm'],
      trim: true,
      maxLength: [200, 'Tên sản phẩm không được vượt quá 200 ký tự'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    sku: {
      type: String,
      required: [true, 'Vui lòng nhập mã SKU'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true, // Index để search nhanh
      maxLength: [50, 'Mã SKU không được vượt quá 50 ký tự'],
    },
    description: {
      type: String,
      required: [true, 'Vui lòng nhập mô tả sản phẩm'],
      maxLength: [5000, 'Mô tả không được vượt quá 5000 ký tự'],
    },
    shortDescription: {
      type: String,
      maxLength: [500, 'Mô tả ngắn không được vượt quá 500 ký tự'],
    },

    // Giá và tồn kho
    price: {
      type: Number,
      required: [true, 'Vui lòng nhập giá sản phẩm'],
      min: [0, 'Giá không thể âm'],
    },
    originalPrice: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    stock: {
      type: Number,
      required: [true, 'Vui lòng nhập số lượng tồn kho'],
      min: [0, 'Tồn kho không thể âm'],
      default: 0,
    },

    // Phân loại
    category: {
      type: mongoose.Schema.Types.ObjectId, // ObjectId reference
      ref: 'Category', // Reference to Category model
      required: [true, 'Vui lòng chọn danh mục sản phẩm'],
      index: true, // Index để query nhanh
    },
    brand: {
      type: String,
      required: [true, 'Vui lòng nhập thương hiệu'],
      index: true, // Index cho brand filter
    },
    origin: {
      type: String,
      default: 'Vietnam',
    },

    // Hình ảnh
    images: [
      {
        public_id: {
          type: String,
        },
        url: {
          type: String,
          required: true,
        },
        alt: String,
      },
    ],
    thumbnail: {
      public_id: String,
      url: String,
    },

    // Thông số kỹ thuật
    specs: {
      power: String, // Công suất (VD: 2000W)
      material: String, // Chất liệu (VD: Kính ceramic)
      size: String, // Kích thước (VD: 60cm x 50cm)
      weight: String, // Trọng lượng
      origin: String, // Xuất xứ
      warranty: String, // Bảo hành
      features: [String], // Tính năng đặc biệt
      numberOfBurners: Number, // Số bếp
      safetyFeatures: [String], // Tính năng an toàn
    },
    
    // Alias for specs (used in seed data)
    specifications: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // Đánh giá và ratings
    ratings: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numOfReviews: {
      type: Number,
      default: 0,
    },
    reviews: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },
        comment: {
          type: String,
          required: true,
        },
        images: [
          {
            public_id: String,
            url: String,
          },
        ],
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Trạng thái và metadata
    status: {
      type: String,
      enum: ['draft', 'active', 'inactive', 'out_of_stock'],
      default: 'active',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    soldCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },

    // SEO
    seo: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
    },
    
    // Tags for filtering and search
    tags: [String],
    
    // Featured flag (alias for isFeatured)
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Tự động thêm createdAt và updatedAt
  }
);

// Tạo index cho search và filter
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, brand: 1 });
productSchema.index({ price: 1 });
productSchema.index({ ratings: -1 });
productSchema.index({ createdAt: -1 });

// Virtual populate cho số lượng trong giỏ hàng (nếu cần)
productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

// Middleware: Tạo slug trước khi save
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    // Remove Vietnamese accents
    const from = 'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
    const to = 'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd';
    let str = this.name.toLowerCase();
    
    for (let i = 0; i < from.length; i++) {
      str = str.replace(new RegExp(from[i], 'g'), to[i]);
    }
    
    // Also handle uppercase Vietnamese
    const fromUpper = 'ÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ';
    const toUpper = 'AAAAAAAAAAAAAAAAAEEEEEEEEEEEIIIIIOOOOOOOOOOOOOOOOOUUUUUUUUUUUYYYYYD';
    
    for (let i = 0; i < fromUpper.length; i++) {
      str = str.replace(new RegExp(fromUpper[i], 'g'), toUpper[i].toLowerCase());
    }
    
    this.slug = str
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }
  next();
});

// Method: Cập nhật rating trung bình
productSchema.methods.updateRatings = function () {
  if (this.reviews.length === 0) {
    this.ratings = 0;
    this.numOfReviews = 0;
  } else {
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.ratings = (totalRating / this.reviews.length).toFixed(1);
    this.numOfReviews = this.reviews.length;
  }
};

const Product = mongoose.model('Product', productSchema);

export default Product;
