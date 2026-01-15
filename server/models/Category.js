import mongoose from 'mongoose';

/**
 * Category Model - Danh mục sản phẩm
 */
const categorySchema = new mongoose.Schema(
  {
    // Tên danh mục (tiếng Anh hoặc tên chung)
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên danh mục'],
      trim: true,
      unique: true,
    },
    
    // Tên tiếng Việt
    nameVi: {
      type: String,
      required: [true, 'Tên tiếng Việt là bắt buộc'],
      trim: true,
    },
    
    // Slug (URL-friendly) - QUAN TRỌNG cho query nhanh
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true, // Index để query nhanh bằng slug
    },
    
    // Mô tả
    description: {
      type: String,
      maxLength: [500, 'Mô tả không được vượt quá 500 ký tự'],
    },
    
    // Icon (emoji hoặc icon class)
    icon: {
      type: String,
      default: '📦',
    },
    
    // Hình ảnh
    image: {
      url: String,
      publicId: String,
      alt: String,
    },
    
    // Danh mục cha (cho phân cấp)
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    
    // Cấp độ (0 = root, 1 = level 1, etc.)
    level: {
      type: Number,
      default: 0,
    },
    
    // Thứ tự hiển thị
    order: {
      type: Number,
      default: 0,
    },
    
    // Trạng thái
    isActive: {
      type: Boolean,
      default: true,
    },
    
    // Số lượng sản phẩm active
    productCount: {
      type: Number,
      default: 0,
    },
    
    // SEO
    seo: {
      metaTitle: {
        type: String,
        maxLength: [60, 'Meta title không được vượt quá 60 ký tự'],
      },
      metaDescription: {
        type: String,
        maxLength: [160, 'Meta description không được vượt quá 160 ký tự'],
      },
      keywords: [String],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index compound để query tốt hơn
categorySchema.index({ slug: 1, isActive: 1 });
categorySchema.index({ parent: 1, order: 1 });

// Virtual: Lấy danh sách sản phẩm của category
categorySchema.virtual('products', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'category',
});

// Virtual: Lấy danh mục con
categorySchema.virtual('children', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parent',
});

// Pre-save: Generate slug và nameVi
categorySchema.pre('save', function (next) {
  // Auto-generate slug nếu chưa có
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
  
  // Auto-set nameVi từ name nếu chưa có
  if (!this.nameVi && this.name) {
    this.nameVi = this.name;
  }
  
  next();
});

// Method: Update product count
categorySchema.methods.updateProductCount = async function () {
  const Product = mongoose.model('Product');
  const count = await Product.countDocuments({ 
    category: this._id, 
    status: 'active' 
  });
  this.productCount = count;
  await this.save();
  return count;
};

// Static method: Get active categories
categorySchema.statics.getActiveCategories = async function () {
  return this.find({ isActive: true })
    .sort({ order: 1, name: 1 })
    .select('name nameVi slug icon image productCount order');
};

// Static method: Get category by slug
categorySchema.statics.getBySlug = async function (slug) {
  return this.findOne({ slug, isActive: true });
};

const Category = mongoose.model('Category', categorySchema);

export default Category;
