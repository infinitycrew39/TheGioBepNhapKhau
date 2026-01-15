import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import asyncHandler from 'express-async-handler';

/**
 * @desc    Get all products (Admin)
 * @route   GET /api/admin/products
 * @access  Private/Admin
 */
export const getAdminProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, category, status, featured, inStock } = req.query;

  // Build query
  let query = {};

  // Search by name, brand, or SKU
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  // Filter by category
  if (category) {
    const categoryDoc = await Category.findOne({ slug: category });
    if (categoryDoc) {
      query.category = categoryDoc._id;
    }
  }

  // Filter by status
  if (status) {
    query.status = status;
  }

  // Filter by featured
  if (featured !== undefined) {
    query.isFeatured = featured === 'true';
  }

  // Filter by stock status
  if (inStock) {
    if (inStock === 'out') {
      // Hết hàng: stock = 0
      query.stock = 0;
    } else if (inStock === 'low') {
      // Sắp hết: 0 < stock < 5
      query.stock = { $gt: 0, $lt: 5 };
    } else if (inStock === 'available') {
      // Còn hàng: stock >= 5
      query.stock = { $gte: 5 };
    }
  }

  // Execute query
  const products = await Product.find(query)
    .populate('category', 'name nameVi slug icon')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Product.countDocuments(query);

  res.json({
    success: true,
    products,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      totalProducts: total,
    },
  });
});

/**
 * @desc    Get single product (Admin)
 * @route   GET /api/admin/products/:id
 * @access  Private/Admin
 */
export const getAdminProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name nameVi slug icon image');

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  res.json({
    success: true,
    product,
  });
});

/**
 * @desc    Create new product
 * @route   POST /api/admin/products
 * @access  Private/Admin
 */
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    sku,
    description,
    shortDescription,
    originalPrice,
    price,
    stock,
    category,
    brand,
    origin,
    images,
    specs,
    tags,
    isFeatured,
    isNewArrival,
    isBestSeller,
    status,
  } = req.body;

  // Validate required fields
  if (!name) {
    res.status(400);
    throw new Error('Tên sản phẩm là bắt buộc');
  }

  if (!sku) {
    res.status(400);
    throw new Error('Mã SKU là bắt buộc');
  }

  // Validate SKU format (letters, numbers, hyphens only)
  const skuRegex = /^[A-Z0-9-]+$/;
  const skuUpper = sku.toUpperCase().trim();
  if (!skuRegex.test(skuUpper)) {
    res.status(400);
    throw new Error('Mã SKU chỉ được chứa chữ cái, số và dấu gạch ngang');
  }

  // Check if SKU already exists
  const existingSKU = await Product.findOne({ sku: skuUpper });
  if (existingSKU) {
    res.status(400);
    throw new Error(`Mã SKU "${skuUpper}" đã tồn tại`);
  }

  if (!originalPrice || originalPrice <= 0) {
    res.status(400);
    throw new Error('Giá gốc phải lớn hơn 0');
  }

  if (stock === undefined || stock < 0) {
    res.status(400);
    throw new Error('Số lượng tồn kho không hợp lệ');
  }

  if (!category) {
    res.status(400);
    throw new Error('Danh mục là bắt buộc');
  }

  if (!brand) {
    res.status(400);
    throw new Error('Thương hiệu là bắt buộc');
  }

  // Validate category exists
  let categoryId;
  if (mongoose.Types.ObjectId.isValid(category)) {
    // Nếu là ObjectId
    categoryId = category;
  } else {
    // Nếu là slug, lookup category
    const categoryDoc = await Category.findOne({ slug: category, isActive: true });
    if (!categoryDoc) {
      res.status(400);
      throw new Error(`Không tìm thấy danh mục: ${category}`);
    }
    categoryId = categoryDoc._id;
  }

  // Validate images
  if (!images || images.length === 0) {
    res.status(400);
    throw new Error('Phải có ít nhất 1 hình ảnh');
  }

  if (images.length > 5) {
    res.status(400);
    throw new Error('Tối đa 5 hình ảnh');
  }

  // Generate slug
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  // Check if slug exists
  const existingProduct = await Product.findOne({ slug });
  if (existingProduct) {
    res.status(400);
    throw new Error('Tên sản phẩm đã tồn tại (slug trùng lặp)');
  }

  // Calculate discount
  let discount = 0;
  const finalPrice = price || originalPrice;
  if (finalPrice < originalPrice) {
    discount = Math.round(((originalPrice - finalPrice) / originalPrice) * 100);
  }

  // Create product
  const product = await Product.create({
    name,
    slug,
    sku: skuUpper,
    description: description || '',
    shortDescription: shortDescription || '',
    originalPrice,
    price: finalPrice,
    discount,
    stock,
    category: categoryId,
    brand,
    origin: origin || 'Việt Nam',
    images,
    specs: specs || {},
    tags: tags || [],
    isFeatured: isFeatured || false,
    isNewArrival: isNewArrival || false,
    isBestSeller: isBestSeller || false,
    status: status || 'active',
  });

  // Update category product count
  const categoryDoc = await Category.findById(categoryId);
  if (categoryDoc) {
    await categoryDoc.updateProductCount();
  }

  // Populate category before returning
  await product.populate('category', 'name nameVi slug icon');

  res.status(201).json({
    success: true,
    message: 'Tạo sản phẩm thành công',
    product,
  });
});

/**
 * @desc    Update product
 * @route   PUT /api/admin/products/:id
 * @access  Private/Admin
 */
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  const {
    name,
    sku,
    description,
    shortDescription,
    originalPrice,
    price,
    stock,
    category,
    brand,
    origin,
    images,
    specs,
    tags,
    isFeatured,
    isNewArrival,
    isBestSeller,
    status,
  } = req.body;

  // Update SKU if provided
  if (sku) {
    const skuUpper = sku.toUpperCase().trim();
    
    // Validate SKU format
    const skuRegex = /^[A-Z0-9-]+$/;
    if (!skuRegex.test(skuUpper)) {
      res.status(400);
      throw new Error('Mã SKU chỉ được chứa chữ cái, số và dấu gạch ngang');
    }

    // Check if new SKU already exists (excluding current product)
    if (skuUpper !== product.sku) {
      const existingSKU = await Product.findOne({ sku: skuUpper, _id: { $ne: product._id } });
      if (existingSKU) {
        res.status(400);
        throw new Error(`Mã SKU "${skuUpper}" đã tồn tại`);
      }
      product.sku = skuUpper;
    }
  }

  // Update fields if provided
  if (name) product.name = name;
  if (description) product.description = description;
  if (shortDescription !== undefined) product.shortDescription = shortDescription;
  if (originalPrice) product.originalPrice = originalPrice;
  if (price !== undefined) product.price = price;
  if (stock !== undefined) product.stock = stock;
  if (brand) product.brand = brand;
  if (origin) product.origin = origin;
  if (images) product.images = images;
  if (specs) product.specs = specs;
  if (tags) product.tags = tags;
  if (isFeatured !== undefined) product.isFeatured = isFeatured;
  if (isNewArrival !== undefined) product.isNewArrival = isNewArrival;
  if (isBestSeller !== undefined) product.isBestSeller = isBestSeller;
  if (status) product.status = status;

  // Update category if provided
  if (category) {
    const oldCategoryId = product.category;
    
    let newCategoryId;
    if (mongoose.Types.ObjectId.isValid(category)) {
      newCategoryId = category;
    } else {
      const categoryDoc = await Category.findOne({ slug: category, isActive: true });
      if (!categoryDoc) {
        res.status(400);
        throw new Error(`Không tìm thấy danh mục: ${category}`);
      }
      newCategoryId = categoryDoc._id;
    }

    product.category = newCategoryId;

    // Update product count for both old and new categories
    if (oldCategoryId.toString() !== newCategoryId.toString()) {
      const oldCategory = await Category.findById(oldCategoryId);
      if (oldCategory) {
        await oldCategory.updateProductCount();
      }

      const newCategory = await Category.findById(newCategoryId);
      if (newCategory) {
        await newCategory.updateProductCount();
      }
    }
  }

  // Update slug if name changed
  if (name && name !== product.name) {
    const newSlug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

    // Check if new slug exists
    const existingProduct = await Product.findOne({ slug: newSlug, _id: { $ne: product._id } });
    if (existingProduct) {
      res.status(400);
      throw new Error('Tên sản phẩm đã tồn tại (slug trùng lặp)');
    }

    product.slug = newSlug;
  }

  // Recalculate discount
  if (price !== undefined || originalPrice !== undefined) {
    const finalOriginalPrice = originalPrice || product.originalPrice;
    const finalPrice = price !== undefined ? price : product.price;
    
    if (finalPrice < finalOriginalPrice) {
      product.discount = Math.round(((finalOriginalPrice - finalPrice) / finalOriginalPrice) * 100);
    } else {
      product.discount = 0;
    }
  }

  await product.save();

  // Populate category before returning
  await product.populate('category', 'name nameVi slug icon');

  res.json({
    success: true,
    message: 'Cập nhật sản phẩm thành công',
    product,
  });
});

/**
 * @desc    Delete product (Soft Delete - set status to inactive)
 * @route   DELETE /api/admin/products/:id
 * @access  Private/Admin
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  // Soft delete: set status to inactive instead of removing from database
  product.status = 'inactive';
  await product.save();

  // Update category product count (inactive products don't count)
  const category = await Category.findById(product.category);
  if (category) {
    await category.updateProductCount();
  }

  res.json({
    success: true,
    message: 'Đã chuyển sản phẩm sang trạng thái ngừng hoạt động',
    product: {
      _id: product._id,
      name: product.name,
      status: product.status,
    },
  });
});

/**
 * @desc    Delete multiple products (Soft Delete - set status to inactive)
 * @route   DELETE /api/admin/products
 * @access  Private/Admin
 */
export const deleteMultipleProducts = asyncHandler(async (req, res) => {
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    res.status(400);
    throw new Error('Danh sách ID không hợp lệ');
  }

  // Get products and their categories before soft deleting
  const products = await Product.find({ _id: { $in: ids } }).select('category');
  const categoryIds = [...new Set(products.map(p => p.category.toString()))];

  // Soft delete: set status to inactive instead of removing from database
  const result = await Product.updateMany(
    { _id: { $in: ids } },
    { $set: { status: 'inactive' } }
  );

  // Update category product counts (inactive products don't count)
  for (const categoryId of categoryIds) {
    const category = await Category.findById(categoryId);
    if (category) {
      await category.updateProductCount();
    }
  }

  res.json({
    success: true,
    message: `Đã chuyển ${result.modifiedCount} sản phẩm sang trạng thái ngừng hoạt động`,
    modifiedCount: result.modifiedCount,
  });
});

/**
 * @desc    Toggle product featured status
 * @route   PATCH /api/admin/products/:id/featured
 * @access  Private/Admin
 */
export const toggleProductFeatured = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  product.isFeatured = !product.isFeatured;
  await product.save();

  res.json({
    success: true,
    message: `Sản phẩm ${product.isFeatured ? 'đã được đánh dấu' : 'đã bỏ đánh dấu'} nổi bật`,
    isFeatured: product.isFeatured,
  });
});

/**
 * @desc    Update product stock
 * @route   PATCH /api/admin/products/:id/stock
 * @access  Private/Admin
 */
export const updateProductStock = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  const { stock } = req.body;

  if (stock === undefined || stock < 0) {
    res.status(400);
    throw new Error('Số lượng tồn kho không hợp lệ');
  }

  product.stock = stock;

  // Auto-update status based on stock
  if (stock === 0) {
    product.status = 'out_of_stock';
  } else if (product.status === 'out_of_stock') {
    product.status = 'active';
  }

  await product.save();

  res.json({
    success: true,
    message: 'Cập nhật tồn kho thành công',
    stock: product.stock,
    status: product.status,
  });
});

/**
 * @desc    Get product statistics
 * @route   GET /api/admin/products/stats
 * @access  Private/Admin
 */
export const getProductStats = asyncHandler(async (req, res) => {
  const totalProducts = await Product.countDocuments();
  const activeProducts = await Product.countDocuments({ status: 'active' });
  const outOfStockProducts = await Product.countDocuments({ status: 'out_of_stock' });
  const featuredProducts = await Product.countDocuments({ isFeatured: true });

  // Get products by category
  const categories = await Category.find({ isActive: true }).select('name nameVi slug productCount');

  // Top selling products
  const topSelling = await Product.find({ status: 'active' })
    .sort('-soldCount')
    .limit(5)
    .select('name slug price images soldCount')
    .populate('category', 'name nameVi slug');

  // Low stock products
  const lowStock = await Product.find({ status: 'active', stock: { $lte: 5, $gt: 0 } })
    .sort('stock')
    .limit(5)
    .select('name slug stock')
    .populate('category', 'name nameVi slug');

  res.json({
    success: true,
    stats: {
      totalProducts,
      activeProducts,
      outOfStockProducts,
      featuredProducts,
      categories,
      topSelling,
      lowStock,
    },
  });
});
