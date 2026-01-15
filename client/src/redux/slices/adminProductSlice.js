import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Initial state
const initialState = {
  products: [],
  product: null,
  stats: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
  filters: {
    search: '',
    category: '',
    brand: '',
    status: '',
    minPrice: '',
    maxPrice: '',
    inStock: '',
    featured: '',
  },
  sortBy: 'createdAt',
  order: 'desc',
  selectedProducts: [],
};

// Async Thunks

// Get all products
export const getProducts = createAsyncThunk(
  'adminProducts/getProducts',
  async (params, { rejectWithValue }) => {
    try {
      console.log('🚀 Admin getProducts: Starting with params:', params);
      const response = await api.get('/admin/products', { params });
      // Backend trả: { success, products, pagination }
      // Axios interceptor đã trả về response.data nên response = { success, products, pagination }
      console.log('✅ Admin getProducts response:', response);
      console.log('✅ Admin getProducts products:', response?.products?.length);
      return { products: response.products, pagination: response.pagination };
    } catch (error) {
      console.error('❌ Admin getProducts error:', error);
      return rejectWithValue(error || 'Không thể tải danh sách sản phẩm');
    }
  }
);

// Get single product
export const getProduct = createAsyncThunk(
  'adminProducts/getProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/admin/products/${id}`);
      return response; // { success, product }
    } catch (error) {
      return rejectWithValue(error || 'Không thể tải thông tin sản phẩm');
    }
  }
);

// Create product
export const createProduct = createAsyncThunk(
  'adminProducts/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/products', productData);
      return response; // { success, message, product }
    } catch (error) {
      return rejectWithValue(error || 'Không thể tạo sản phẩm');
    }
  }
);

// Update product
export const updateProduct = createAsyncThunk(
  'adminProducts/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/admin/products/${id}`, productData);
      return response; // { success, message, product }
    } catch (error) {
      return rejectWithValue(error || 'Không thể cập nhật sản phẩm');
    }
  }
);

// Delete product (Soft Delete - update status to inactive)
export const deleteProduct = createAsyncThunk(
  'adminProducts/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/admin/products/${id}`);
      // Backend trả: { success, message, product: { _id, name, status: 'inactive' } }
      return { ...response, id }; // { success, message, product, id }
    } catch (error) {
      return rejectWithValue(error || 'Không thể xóa sản phẩm');
    }
  }
);

// Bulk delete products
export const bulkDeleteProducts = createAsyncThunk(
  'adminProducts/bulkDeleteProducts',
  async (productIds, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/products/bulk-delete', {
        productIds,
      });
      return { ...response, productIds };
    } catch (error) {
      return rejectWithValue(error || 'Không thể xóa sản phẩm');
    }
  }
);

// Bulk update products
export const bulkUpdateProducts = createAsyncThunk(
  'adminProducts/bulkUpdateProducts',
  async ({ productIds, updateData }, { rejectWithValue }) => {
    try {
      const response = await api.post('/admin/products/bulk-update', {
        productIds,
        updateData,
      });
      return response;
    } catch (error) {
      return rejectWithValue(error || 'Không thể cập nhật sản phẩm');
    }
  }
);

// Duplicate product
export const duplicateProduct = createAsyncThunk(
  'adminProducts/duplicateProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.post(`/admin/products/${id}/duplicate`);
      return response;
    } catch (error) {
      return rejectWithValue(error || 'Không thể nhân bản sản phẩm');
    }
  }
);

// Get product stats
export const getProductStats = createAsyncThunk(
  'adminProducts/getProductStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/products/stats');
      return response; // { success, stats }
    } catch (error) {
      return rejectWithValue(error || 'Không thể tải thống kê');
    }
  }
);

// Slice
const adminProductSlice = createSlice({
  name: 'adminProducts',
  initialState,
  reducers: {
    // Set filters
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    // Reset filters
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    // Set sort
    setSort: (state, action) => {
      state.sortBy = action.payload.sortBy;
      state.order = action.payload.order;
    },
    // Set pagination
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    // Select products
    selectProduct: (state, action) => {
      const id = action.payload;
      if (state.selectedProducts.includes(id)) {
        state.selectedProducts = state.selectedProducts.filter(
          (pid) => pid !== id
        );
      } else {
        state.selectedProducts.push(id);
      }
    },
    // Select all products
    selectAllProducts: (state) => {
      if (state.selectedProducts.length === state.products.length) {
        state.selectedProducts = [];
      } else {
        state.selectedProducts = state.products.map((p) => p._id);
      }
    },
    // Clear selection
    clearSelection: (state) => {
      state.selectedProducts = [];
    },
    // Clear product detail
    clearProduct: (state) => {
      state.product = null;
    },
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get products
      .addCase(getProducts.pending, (state) => {
        console.log('⏳ Admin Reducer: getProducts.pending');
        state.loading = true;
        state.error = null;
      })
      .addCase(getProducts.fulfilled, (state, action) => {
        console.log('✅ Admin Reducer: getProducts.fulfilled');
        console.log('✅ Admin Payload:', action.payload);
        console.log('✅ Admin Payload.products:', action.payload?.products?.length);
        state.loading = false;
        state.products = action.payload.products; // FIX: đúng là products không phải data
        state.pagination = action.payload.pagination;
        state.selectedProducts = [];
        console.log('✅ Admin State updated, products:', state.products.length, 'items');
      })
      .addCase(getProducts.rejected, (state, action) => {
        console.error('❌ Admin Reducer: getProducts.rejected', action.payload);
        state.loading = false;
        state.error = action.payload;
      })

      // Get product
      .addCase(getProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.product = action.payload.product; // { success, product }
      })
      .addCase(getProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create product
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update product
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.product = action.payload.product; // { success, message, product }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete product (Soft Delete - update status to inactive)
      // Instead of removing from list, update status to 'inactive'
      // The product will be filtered out by status filter if needed
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const productIndex = state.products.findIndex((p) => p._id === action.payload.id);
        if (productIndex !== -1 && action.payload.product) {
          state.products[productIndex].status = action.payload.product.status;
        }
      })

      // Bulk delete (Soft Delete - update status to inactive)
      // Instead of removing from list, update all products' status to 'inactive'
      .addCase(bulkDeleteProducts.fulfilled, (state, action) => {
        const deletedIds = action.payload.productIds;
        state.products = state.products.map((p) =>
          deletedIds.includes(p._id) ? { ...p, status: 'inactive' } : p
        );
        state.selectedProducts = [];
      })

      // Get stats
      .addCase(getProductStats.fulfilled, (state, action) => {
        state.stats = action.payload.stats; // { success, stats }
      });
  },
});

export const {
  setFilters,
  resetFilters,
  setSort,
  setPagination,
  selectProduct,
  selectAllProducts,
  clearSelection,
  clearProduct,
  clearError,
} = adminProductSlice.actions;

export default adminProductSlice.reducer;
