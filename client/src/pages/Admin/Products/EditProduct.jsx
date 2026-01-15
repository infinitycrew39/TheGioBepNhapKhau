import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { getProduct, updateProduct } from '../../../redux/slices/adminProductSlice';
import api from '../../../services/api';
import {
  FiArrowLeft,
  FiSave,
  FiX,
  FiPlus,
  FiTrash2,
  FiImage,
} from 'react-icons/fi';
import { toast } from 'react-toastify';

const EditProduct = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { product, loading: productLoading } = useSelector((state) => state.adminProducts);

  // Specification options
  const specOptions = [
    { value: 'power', label: 'Công suất (Power)' },
    { value: 'material', label: 'Chất liệu (Material)' },
    { value: 'size', label: 'Kích thước (Size)' },
    { value: 'weight', label: 'Trọng lượng (Weight)' },
    { value: 'origin', label: 'Xuất xứ (Origin)' },
    { value: 'warranty', label: 'Bảo hành (Warranty)' },
    { value: 'features', label: 'Tính năng (Features)' },
    { value: 'numberOfBurners', label: 'Số bếp (Number of Burners)' },
    { value: 'safetyFeatures', label: 'Tính năng an toàn (Safety Features)' },
  ];

  // Categories
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    shortDescription: '',
    originalPrice: '',
    price: '',
    stock: 0,
    category: '',
    brand: '',
    origin: 'Việt Nam',
    images: [],
    specs: {},
    tags: [],
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    status: 'active',
  });

  // Image input
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');

  // Specs
  const [specKey, setSpecKey] = useState('');
  const [specValue, setSpecValue] = useState('');

  // Tags
  const [tagInput, setTagInput] = useState('');

  // Loading
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Load product data
  useEffect(() => {
    loadProduct();
    loadCategories();
  }, [id]);

  // Populate form when product is loaded
  useEffect(() => {
    if (product && product._id === id) {
      setFormData({
        name: product.name || '',
        sku: product.sku || '',
        description: product.description || '',
        shortDescription: product.shortDescription || '',
        originalPrice: product.originalPrice || '',
        price: product.price || '',
        stock: product.stock || 0,
        category: product.category?._id || product.category || '',
        brand: product.brand || '',
        origin: product.origin || 'Việt Nam',
        images: product.images || [],
        specs: product.specs || {},
        tags: product.tags || [],
        isFeatured: product.isFeatured || false,
        isNewArrival: product.isNewArrival || false,
        isBestSeller: product.isBestSeller || false,
        status: product.status || 'active',
      });
      setInitialLoading(false);
    }
  }, [product, id]);

  const loadProduct = async () => {
    try {
      await dispatch(getProduct(id)).unwrap();
    } catch (error) {
      console.error('Error loading product:', error);
      toast.error('Không thể tải thông tin sản phẩm');
      navigate('/admin/products');
    }
  };

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await api.get('/categories');
      setCategories(response.categories || []);
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Không thể tải danh mục');
    } finally {
      setLoadingCategories(false);
    }
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Add image
  const handleAddImage = () => {
    if (!imageUrl.trim()) {
      toast.error('Vui lòng nhập URL hình ảnh');
      return;
    }

    if (formData.images.length >= 5) {
      toast.error('Tối đa 5 hình ảnh');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        {
          url: imageUrl.trim(),
          alt: imageAlt.trim() || formData.name || 'Product image',
          isMain: prev.images.length === 0,
        },
      ],
    }));

    setImageUrl('');
    setImageAlt('');
    toast.success('Đã thêm hình ảnh');
  };

  // Remove image
  const handleRemoveImage = (index) => {
    setFormData((prev) => {
      const newImages = prev.images.filter((_, i) => i !== index);
      if (newImages.length > 0 && prev.images[index].isMain) {
        newImages[0].isMain = true;
      }
      return { ...prev, images: newImages };
    });
    toast.success('Đã xóa hình ảnh');
  };

  // Set main image
  const handleSetMainImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => ({
        ...img,
        isMain: i === index,
      })),
    }));
  };

  // Add spec
  const handleAddSpec = () => {
    if (!specKey.trim() || !specValue.trim()) {
      toast.error('Vui lòng nhập tên và giá trị thông số');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      specs: {
        ...prev.specs,
        [specKey.trim()]: specValue.trim(),
      },
    }));

    setSpecKey('');
    setSpecValue('');
    toast.success('Đã thêm thông số');
  };

  // Remove spec
  const handleRemoveSpec = (key) => {
    setFormData((prev) => {
      const newSpecs = { ...prev.specs };
      delete newSpecs[key];
      return { ...prev, specs: newSpecs };
    });
  };

  // Add tag
  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (!tag) {
      toast.error('Vui lòng nhập tag');
      return;
    }

    if (formData.tags.includes(tag)) {
      toast.error('Tag đã tồn tại');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      tags: [...prev.tags, tag],
    }));

    setTagInput('');
  };

  // Remove tag
  const handleRemoveTag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  // Validate form
  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error('Vui lòng nhập tên sản phẩm');
      return false;
    }

    if (!formData.sku.trim()) {
      toast.error('Vui lòng nhập mã SKU');
      return false;
    }

    // Validate SKU format (only letters, numbers, and hyphens)
    const skuRegex = /^[A-Z0-9-]+$/i;
    if (!skuRegex.test(formData.sku.trim())) {
      toast.error('Mã SKU chỉ được chứa chữ cái, số và dấu gạch ngang');
      return false;
    }

    if (!formData.category) {
      toast.error('Vui lòng chọn danh mục');
      return false;
    }

    if (!formData.brand.trim()) {
      toast.error('Vui lòng nhập thương hiệu');
      return false;
    }

    const originalPrice = Number(formData.originalPrice);
    if (!originalPrice || originalPrice <= 0) {
      toast.error('Giá gốc phải lớn hơn 0');
      return false;
    }

    const price = formData.price ? Number(formData.price) : originalPrice;
    if (price < 0) {
      toast.error('Giá bán không hợp lệ');
      return false;
    }

    if (price > originalPrice) {
      toast.error('Giá bán không được lớn hơn giá gốc');
      return false;
    }

    const stock = Number(formData.stock);
    if (stock < 0) {
      toast.error('Số lượng tồn kho không hợp lệ');
      return false;
    }

    if (formData.images.length === 0) {
      toast.error('Vui lòng thêm ít nhất 1 hình ảnh');
      return false;
    }

    return true;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Prepare data
      const productData = {
        ...formData,
        originalPrice: Number(formData.originalPrice),
        price: formData.price ? Number(formData.price) : Number(formData.originalPrice),
        stock: Number(formData.stock),
      };

      // Update product
      await dispatch(updateProduct({ id, productData })).unwrap();

      toast.success('Cập nhật sản phẩm thành công!');
      navigate('/admin/products');
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error(error || 'Không thể cập nhật sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  // Calculate discount
  const calculateDiscount = () => {
    const originalPrice = Number(formData.originalPrice);
    const price = formData.price ? Number(formData.price) : originalPrice;

    if (originalPrice > 0 && price < originalPrice) {
      return Math.round(((originalPrice - price) / originalPrice) * 100);
    }
    return 0;
  };

  // Show loading state
  if (initialLoading || productLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <svg
            className="animate-spin h-12 w-12 text-orange-500 mx-auto mb-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p className="text-gray-600">Đang tải thông tin sản phẩm...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin/products')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Chỉnh sửa sản phẩm</h1>
            <p className="text-gray-600 mt-1">Cập nhật thông tin sản phẩm</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content - 2 columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Thông tin cơ bản
              </h2>

              {/* Name */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên sản phẩm <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="VD: Bộ nồi cao cấp 5 món..."
                  required
                />
              </div>

              {/* SKU */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mã SKU <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent uppercase"
                  placeholder="VD: BEP-GAS-RINNAI-001"
                  required
                  maxLength="50"
                  style={{ textTransform: 'uppercase' }}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Chỉ chữ cái, số và dấu gạch ngang. Mã SKU phải là duy nhất.
                </p>
              </div>

              {/* Short description */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả ngắn
                </label>
                <input
                  type="text"
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Mô tả ngắn gọn về sản phẩm..."
                  maxLength="200"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.shortDescription.length}/200 ký tự
                </p>
              </div>

              {/* Description */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả chi tiết
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="6"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Mô tả chi tiết về sản phẩm..."
                />
              </div>

              {/* Category & Brand */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Danh mục <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                    disabled={loadingCategories}
                  >
                    <option value="">
                      {loadingCategories ? 'Đang tải...' : 'Chọn danh mục'}
                    </option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.icon} {cat.nameVi}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thương hiệu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="VD: Lock&Lock, Comet..."
                    required
                  />
                </div>
              </div>

              {/* Origin */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Xuất xứ
                </label>
                <input
                  type="text"
                  name="origin"
                  value={formData.origin}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="VD: Việt Nam, Hàn Quốc, Nhật Bản..."
                />
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Giá & Tồn kho</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Original price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giá gốc (₫) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>

                {/* Sale price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giá bán (₫)
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Để trống nếu không giảm giá"
                    min="0"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tồn kho
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>

              {/* Discount preview */}
              {calculateDiscount() > 0 && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-800">
                    💰 Giảm giá: <span className="font-semibold">{calculateDiscount()}%</span>
                  </p>
                </div>
              )}
            </div>

            {/* Images */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Hình ảnh <span className="text-red-500">*</span>
              </h2>

              {/* Add image form */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-7">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="URL hình ảnh..."
                    />
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      value={imageAlt}
                      onChange={(e) => setImageAlt(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Mô tả (tùy chọn)"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddImage}
                      className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center"
                    >
                      <FiPlus className="mr-2" />
                      Thêm
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Tối đa 5 hình ảnh. Hình đầu tiên sẽ là hình chính.
                </p>
              </div>

              {/* Image preview */}
              {formData.images.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {formData.images.map((img, index) => (
                    <div key={index} className="relative group">
                      <div
                        className={`aspect-square rounded-lg overflow-hidden border-2 ${
                          img.isMain ? 'border-orange-500' : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.alt}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/200?text=Error';
                          }}
                        />
                      </div>
                      {img.isMain && (
                        <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 rounded">
                          Chính
                        </div>
                      )}
                      <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!img.isMain && (
                          <button
                            type="button"
                            onClick={() => handleSetMainImage(index)}
                            className="p-1 bg-blue-500 hover:bg-blue-600 text-white rounded"
                            title="Đặt làm ảnh chính"
                          >
                            <FiImage className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="p-1 bg-red-500 hover:bg-red-600 text-white rounded"
                          title="Xóa"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <FiImage className="w-12 h-12 mx-auto mb-2" />
                  <p>Chưa có hình ảnh</p>
                </div>
              )}
            </div>

            {/* Specifications */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Thông số kỹ thuật
              </h2>

              {/* Add spec form */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5">
                    <select
                      value={specKey}
                      onChange={(e) => setSpecKey(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      <option value="">-- Chọn thông số --</option>
                      {specOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-5">
                    <input
                      type="text"
                      value={specValue}
                      onChange={(e) => setSpecValue(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Giá trị (VD: Inox 304)"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddSpec}
                      className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center"
                    >
                      <FiPlus className="mr-2" />
                      Thêm
                    </button>
                  </div>
                </div>
              </div>

              {/* Specs list */}
              {Object.keys(formData.specs).length > 0 ? (
                <div className="space-y-2">
                  {Object.entries(formData.specs).map(([key, value]) => {
                    const specOption = specOptions.find(opt => opt.value === key);
                    const displayKey = specOption ? specOption.label : key;
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <span className="font-medium text-gray-700">{displayKey}:</span>{' '}
                          <span className="text-gray-600">{value}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSpec(key)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <FiX className="w-5 h-5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center text-gray-400 py-4">Chưa có thông số</p>
              )}
            </div>

            {/* Tags */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Tags</h2>

              {/* Add tag form */}
              <div className="mb-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Nhập tag và nhấn Enter..."
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center"
                  >
                    <FiPlus className="mr-2" />
                    Thêm
                  </button>
                </div>
              </div>

              {/* Tags list */}
              {formData.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-2 text-gray-500 hover:text-red-500"
                      >
                        <FiX className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-400 py-4">Chưa có tags</p>
              )}
            </div>
          </div>

          {/* Sidebar - 1 column */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Trạng thái</h2>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trạng thái sản phẩm
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="active">Hoạt động</option>
                  <option value="draft">Bản nháp</option>
                  <option value="inactive">Ngừng hoạt động</option>
                </select>
              </div>

              {/* Badges */}
              <div className="space-y-3">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={formData.isFeatured}
                    onChange={handleChange}
                    className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-700">⭐ Sản phẩm nổi bật</span>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isNewArrival"
                    checked={formData.isNewArrival}
                    onChange={handleChange}
                    className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-700">🆕 Hàng mới về</span>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isBestSeller"
                    checked={formData.isBestSeller}
                    onChange={handleChange}
                    className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-700">🔥 Bán chạy</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Hành động</h2>

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Đang cập nhật...
                    </>
                  ) : (
                    <>
                      <FiSave className="mr-2" />
                      Cập nhật sản phẩm
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/admin/products')}
                  className="w-full flex items-center justify-center px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors"
                >
                  <FiX className="mr-2" />
                  Hủy
                </button>
              </div>
            </div>

            {/* Info */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">💡 Lưu ý</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Tên sản phẩm, danh mục, thương hiệu là bắt buộc</li>
                <li>• Phải có ít nhất 1 hình ảnh (tối đa 5)</li>
                <li>• Giá bán không được lớn hơn giá gốc</li>
                <li>• Slug sẽ tự động cập nhật nếu đổi tên</li>
                <li>• Giảm giá sẽ tự động tính toán</li>
              </ul>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
