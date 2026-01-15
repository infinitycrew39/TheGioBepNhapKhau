import Product from '../models/Product.js';
import { asyncHandler } from '../middleware/errorHandler.js';

/**
 * @desc    Lấy danh sách sản phẩm với filter, search, pagination
 * @route   GET /api/admin/products (Admin - lấy tất cả)
 * @route   GET /api/products (Public - chỉ lấy active)
 * @access  Public / Admin
 */
export const getProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  // Build query object
  const query = {};

  // Nếu không phải admin route, chỉ lấy sản phẩm active
  const isAdminRoute = req.baseUrl.includes('/admin');
  if (!isAdminRoute) {
    query.status = 'active';
  }

  // Filter by status (admin only)
  if (isAdminRoute && req.query.status) {
    query.status = req.query.status;
  }

  // Filter by category (slug hoặc ObjectId)
  if (req.query.category) {
    // Nếu là slug, cần lookup category trước
    const Category = (await import('../models/Category.js')).default;
    const category = await Category.findOne({ slug: req.query.category });
    if (category) {
      query.category = category._id;
    }
  }

  // Filter by brand
  if (req.query.brand) {
    query.brand = { $regex: req.query.brand, $options: 'i' };
  }

  // Filter by price range
  if (req.query.minPrice || req.query.maxPrice) {
    query.price = {};
    if (req.query.minPrice) query.price.$gte = parseInt(req.query.minPrice);
    if (req.query.maxPrice) query.price.$lte = parseInt(req.query.maxPrice);
  }

  // Search by name, brand, or SKU
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { brand: { $regex: req.query.search, $options: 'i' } },
      { sku: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  // Filter by featured, bestseller, new arrival
  if (req.query.isFeatured === 'true') query.isFeatured = true;
  if (req.query.isBestSeller === 'true') query.isBestSeller = true;
  if (req.query.isNewArrival === 'true') query.isNewArrival = true;

  // Build sort object
  let sort = {};
  const sortBy = req.query.sortBy || 'createdAt';
  const order = req.query.order === 'asc' ? 1 : -1;

  // Support both formats: 'sortBy + order' OR 'sortBy: price-asc'
  if (req.query.sortBy && req.query.sortBy.includes('-')) {
    // Format: 'price-asc', 'price-desc'
    const [field, direction] = req.query.sortBy.split('-');
    sort[field] = direction === 'asc' ? 1 : -1;
  } else {
    // Format: sortBy='price', order='asc'
    sort[sortBy] = order;
  }

  // Execute query
  const products = await Product.find(query)
    .populate('category', 'name nameVi slug icon')
    .sort(sort)
    .limit(limit)
    .skip(skip)
    .select('-reviews'); // Không lấy reviews trong listing

  const total = await Product.countDocuments(query);

  res.json({
    success: true,
    data: {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * @desc    Lấy chi tiết 1 sản phẩm theo ID hoặc slug
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // Tìm theo ID (nếu là ObjectId hợp lệ) hoặc slug
  let product;
  
  // Check if id is a valid MongoDB ObjectId
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    product = await Product.findById(id).populate('reviews.user', 'name avatar');
  } else {
    // Tìm theo slug
    product = await Product.findOne({ slug: id }).populate('reviews.user', 'name avatar');
  }

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  // Tăng view count
  product.viewCount += 1;
  await product.save();

  res.json({
    success: true,
    data: product,
  });
});

/**
 * @desc    Tạo sản phẩm mới
 * @route   POST /api/products
 * @access  Private/Admin
 */
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    shortDescription,
    price,
    originalPrice,
    discount,
    stock,
    category,
    brand,
    images,
    specs,
    isFeatured,
    isNewArrival,
    isBestSeller,
  } = req.body;

  // Validate required fields
  if (!name || !price || !category || !brand) {
    res.status(400);
    throw new Error('Vui lòng điền đầy đủ thông tin bắt buộc');
  }

  // Create product
  const product = await Product.create({
    name,
    description,
    shortDescription,
    price,
    originalPrice: originalPrice || price,
    discount: discount || 0,
    stock: stock || 0,
    category,
    brand,
    images: images || [],
    specs: specs || {},
    isFeatured: isFeatured || false,
    isNewArrival: isNewArrival || false,
    isBestSeller: isBestSeller || false,
  });

  res.status(201).json({
    success: true,
    message: 'Tạo sản phẩm thành công',
    data: product,
  });
});

/**
 * @desc    Cập nhật sản phẩm
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  // Update fields
  Object.keys(req.body).forEach((key) => {
    product[key] = req.body[key];
  });

  await product.save();

  res.json({
    success: true,
    message: 'Cập nhật sản phẩm thành công',
    data: product,
  });
});

/**
 * @desc    Xóa sản phẩm
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  await product.deleteOne();

  res.json({
    success: true,
    message: 'Xóa sản phẩm thành công',
  });
});

/**
 * @desc    Lấy sản phẩm nổi bật
 * @route   GET /api/products/featured
 * @access  Public
 */
export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 8;

  const products = await Product.find({ isFeatured: true, isAvailable: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-reviews');

  res.json({
    success: true,
    data: products,
  });
});

/**
 * @desc    Lấy sản phẩm bán chạy
 * @route   GET /api/products/bestsellers
 * @access  Public
 */
export const getBestSellers = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 8;

  const products = await Product.find({ isBestSeller: true, isAvailable: true })
    .sort({ soldCount: -1 })
    .limit(limit)
    .select('-reviews');

  res.json({
    success: true,
    data: products,
  });
});

/**
 * @desc    Lấy sản phẩm mới về
 * @route   GET /api/products/new-arrivals
 * @access  Public
 */
export const getNewArrivals = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 8;

  const products = await Product.find({ isNewArrival: true, isAvailable: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-reviews');

  res.json({
    success: true,
    data: products,
  });
});

/**
 * @desc    Thêm review cho sản phẩm
 * @route   POST /api/products/:id/reviews
 * @access  Private
 */
export const addProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  if (!rating || !comment) {
    res.status(400);
    throw new Error('Vui lòng nhập đầy đủ đánh giá và nhận xét');
  }

  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  // Check if user already reviewed
  const alreadyReviewed = product.reviews.find(
    (review) => review.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed) {
    res.status(400);
    throw new Error('Bạn đã đánh giá sản phẩm này rồi');
  }

  // Add review
  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  product.reviews.push(review);

  // Update ratings
  product.updateRatings();

  await product.save();

  res.status(201).json({
    success: true,
    message: 'Đánh giá sản phẩm thành công',
  });
});

/**
 * @desc    Lấy sản phẩm liên quan
 * @route   GET /api/products/:id/related
 * @access  Public
 */
export const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  const limit = parseInt(req.query.limit) || 4;

  // Tìm sản phẩm cùng category, loại trừ sản phẩm hiện tại
  const relatedProducts = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isAvailable: true,
  })
    .limit(limit)
    .select('-reviews');

  res.json({
    success: true,
    data: relatedProducts,
  });
});

/**
 * @desc    Xóa nhiều sản phẩm (bulk delete)
 * @route   POST /api/admin/products/bulk-delete
 * @access  Private/Admin
 */
export const bulkDeleteProducts = asyncHandler(async (req, res) => {
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    res.status(400);
    throw new Error('Vui lòng cung cấp danh sách ID sản phẩm');
  }

  const result = await Product.deleteMany({ _id: { $in: ids } });

  res.json({
    success: true,
    message: `Đã xóa ${result.deletedCount} sản phẩm`,
    data: { deletedCount: result.deletedCount },
  });
});

/**
 * @desc    Cập nhật nhiều sản phẩm (bulk update)
 * @route   POST /api/admin/products/bulk-update
 * @access  Private/Admin
 */
export const bulkUpdateProducts = asyncHandler(async (req, res) => {
  const { ids, updates } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    res.status(400);
    throw new Error('Vui lòng cung cấp danh sách ID sản phẩm');
  }

  if (!updates || Object.keys(updates).length === 0) {
    res.status(400);
    throw new Error('Vui lòng cung cấp dữ liệu cập nhật');
  }

  const result = await Product.updateMany(
    { _id: { $in: ids } },
    { $set: updates }
  );

  res.json({
    success: true,
    message: `Đã cập nhật ${result.modifiedCount} sản phẩm`,
    data: { modifiedCount: result.modifiedCount },
  });
});

/**
 * @desc    Nhân bản sản phẩm
 * @route   POST /api/admin/products/:id/duplicate
 * @access  Private/Admin
 */
export const duplicateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Không tìm thấy sản phẩm');
  }

  // Tạo bản sao
  const duplicatedProduct = new Product({
    ...product.toObject(),
    _id: undefined,
    name: `${product.name} (Copy)`,
    slug: `${product.slug}-copy-${Date.now()}`,
    createdAt: undefined,
    updatedAt: undefined,
  });

  const savedProduct = await duplicatedProduct.save();

  res.status(201).json({
    success: true,
    message: 'Đã nhân bản sản phẩm thành công',
    data: savedProduct,
  });
});

/**
 * @desc    Lấy thống kê sản phẩm
 * @route   GET /api/admin/products/stats
 * @access  Private/Admin
 */
export const getProductStats = asyncHandler(async (req, res) => {
  const totalProducts = await Product.countDocuments();
  const publishedProducts = await Product.countDocuments({ status: 'active' });
  const draftProducts = await Product.countDocuments({ status: 'draft' });
  const outOfStock = await Product.countDocuments({ stock: 0 });
  const lowStock = await Product.countDocuments({ stock: { $gt: 0, $lte: 10 } });

  // Tính tổng giá trị tồn kho
  const inventoryValue = await Product.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: { $multiply: ['$price', '$stock'] } },
      },
    },
  ]);

  // Lấy sản phẩm bán chạy nhất
  const topProducts = await Product.find()
    .sort({ soldCount: -1 })
    .limit(5)
    .select('name soldCount price');

  res.json({
    success: true,
    data: {
      totalProducts,
      publishedProducts,
      draftProducts,
      outOfStock,
      lowStock,
      inventoryValue: inventoryValue[0]?.total || 0,
      topProducts,
    },
  });
});
