import Category from '../models/Category.js';
import asyncHandler from 'express-async-handler';

/**
 * @desc    Get all active categories (Public)
 * @route   GET /api/categories
 * @access  Public
 */
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.getActiveCategories();

  res.json({
    success: true,
    categories,
  });
});

/**
 * @desc    Get category by slug (Public)
 * @route   GET /api/categories/:slug
 * @access  Public
 */
export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.getBySlug(req.params.slug);

  if (!category) {
    res.status(404);
    throw new Error('Không tìm thấy danh mục');
  }

  res.json({
    success: true,
    category,
  });
});

/**
 * @desc    Get all categories (Admin)
 * @route   GET /api/admin/categories
 * @access  Private/Admin
 */
export const getAdminCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find()
    .sort({ order: 1, name: 1 })
    .populate('parent', 'name nameVi slug');

  res.json({
    success: true,
    categories,
  });
});

/**
 * @desc    Get category by ID (Admin)
 * @route   GET /api/admin/categories/:id
 * @access  Private/Admin
 */
export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)
    .populate('parent', 'name nameVi slug');

  if (!category) {
    res.status(404);
    throw new Error('Không tìm thấy danh mục');
  }

  res.json({
    success: true,
    category,
  });
});

/**
 * @desc    Create category
 * @route   POST /api/admin/categories
 * @access  Private/Admin
 */
export const createCategory = asyncHandler(async (req, res) => {
  const {
    name,
    nameVi,
    slug,
    description,
    icon,
    image,
    parent,
    order,
    isActive,
    seo,
  } = req.body;

  // Validate required fields
  if (!name) {
    res.status(400);
    throw new Error('Tên danh mục là bắt buộc');
  }

  if (!nameVi) {
    res.status(400);
    throw new Error('Tên tiếng Việt là bắt buộc');
  }

  // Check if slug already exists
  if (slug) {
    const existingCategory = await Category.findOne({ slug });
    if (existingCategory) {
      res.status(400);
      throw new Error('Slug đã tồn tại');
    }
  }

  // Create category
  const category = await Category.create({
    name,
    nameVi,
    slug,
    description,
    icon,
    image,
    parent,
    order: order || 0,
    isActive: isActive !== undefined ? isActive : true,
    seo,
  });

  res.status(201).json({
    success: true,
    message: 'Tạo danh mục thành công',
    category,
  });
});

/**
 * @desc    Update category
 * @route   PUT /api/admin/categories/:id
 * @access  Private/Admin
 */
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Không tìm thấy danh mục');
  }

  const {
    name,
    nameVi,
    slug,
    description,
    icon,
    image,
    parent,
    order,
    isActive,
    seo,
  } = req.body;

  // Check if new slug already exists
  if (slug && slug !== category.slug) {
    const existingCategory = await Category.findOne({ slug, _id: { $ne: category._id } });
    if (existingCategory) {
      res.status(400);
      throw new Error('Slug đã tồn tại');
    }
  }

  // Update fields
  if (name) category.name = name;
  if (nameVi) category.nameVi = nameVi;
  if (slug) category.slug = slug;
  if (description !== undefined) category.description = description;
  if (icon !== undefined) category.icon = icon;
  if (image !== undefined) category.image = image;
  if (parent !== undefined) category.parent = parent;
  if (order !== undefined) category.order = order;
  if (isActive !== undefined) category.isActive = isActive;
  if (seo) category.seo = seo;

  await category.save();

  res.json({
    success: true,
    message: 'Cập nhật danh mục thành công',
    category,
  });
});

/**
 * @desc    Delete category
 * @route   DELETE /api/admin/categories/:id
 * @access  Private/Admin
 */
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Không tìm thấy danh mục');
  }

  // Check if category has products
  if (category.productCount > 0) {
    res.status(400);
    throw new Error(`Không thể xóa danh mục có ${category.productCount} sản phẩm. Vui lòng chuyển sản phẩm sang danh mục khác trước.`);
  }

  // Check if category has children
  const children = await Category.countDocuments({ parent: category._id });
  if (children > 0) {
    res.status(400);
    throw new Error(`Không thể xóa danh mục có ${children} danh mục con. Vui lòng xóa danh mục con trước.`);
  }

  await category.deleteOne();

  res.json({
    success: true,
    message: 'Xóa danh mục thành công',
  });
});

/**
 * @desc    Update category product count
 * @route   PATCH /api/admin/categories/:id/update-count
 * @access  Private/Admin
 */
export const updateCategoryProductCount = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Không tìm thấy danh mục');
  }

  const count = await category.updateProductCount();

  res.json({
    success: true,
    message: 'Cập nhật số lượng sản phẩm thành công',
    productCount: count,
  });
});

/**
 * @desc    Update all categories product count
 * @route   PATCH /api/admin/categories/update-all-counts
 * @access  Private/Admin
 */
export const updateAllCategoryProductCounts = asyncHandler(async (req, res) => {
  const categories = await Category.find();

  for (const category of categories) {
    await category.updateProductCount();
  }

  res.json({
    success: true,
    message: `Đã cập nhật số lượng sản phẩm cho ${categories.length} danh mục`,
  });
});
