import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getProducts as getProductsAPI,
  getFeaturedProducts as getFeaturedProductsAPI,
  getNewArrivals as getNewArrivalsAPI,
  getBestSellers as getBestSellersAPI,
  getProductBySlug as getProductBySlugAPI,
  getRelatedProducts as getRelatedProductsAPI,
} from '../../services/api';

/**
 * Product Slice - Quản lý state sản phẩm
 */
const initialState = {
  // Danh sách sản phẩm chính
  products: [],
  productsLoading: false,
  productsError: null,
  
  // Sản phẩm nổi bật
  featuredProducts: [],
  featuredLoading: false,
  
  // Sản phẩm mới
  newArrivals: [],
  newArrivalsLoading: false,
  
  // Sản phẩm bán chạy
  bestSellers: [],
  bestSellersLoading: false,
  
  // Chi tiết sản phẩm
  currentProduct: null,
  productLoading: false,
  productError: null,
  
  // Sản phẩm liên quan
  relatedProducts: [],
  
  // Filters
  filters: {
    category: '',
    brand: '',
    minPrice: '',
    maxPrice: '',
    search: '',
    sort: 'newest',
  },
  
  // Pagination
  pagination: {
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  },
};

// ==================== ASYNC THUNKS ====================

/**
 * Fetch danh sách sản phẩm với filters
 */
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getProductsAPI(params);
      // Backend trả: { success, data: { products, pagination } }
      // Axios interceptor trả: { data: { products, pagination } }
      console.log('fetchProducts response:', response);
      return response.data; // Trả về { products, pagination }
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

/**
 * Fetch sản phẩm nổi bật
 */
export const fetchFeaturedProducts = createAsyncThunk(
  'products/fetchFeaturedProducts',
  async (limit = 8, { rejectWithValue }) => {
    try {
      console.log('🚀 fetchFeaturedProducts: Starting...');
      const response = await getFeaturedProductsAPI(limit);
      console.log('✅ fetchFeaturedProducts response:', response);
      console.log('✅ fetchFeaturedProducts response.data:', response.data);
      console.log('✅ fetchFeaturedProducts response.data type:', Array.isArray(response.data));
      // Response = { success, data: [...products] }
      return response.data; 
    } catch (error) {
      console.error('❌ fetchFeaturedProducts error:', error);
      return rejectWithValue(error);
    }
  }
);

/**
 * Fetch sản phẩm mới về
 */
export const fetchNewArrivals = createAsyncThunk(
  'products/fetchNewArrivals',
  async (limit = 8, { rejectWithValue }) => {
    try {
      console.log('🚀 fetchNewArrivals: Starting...');
      const response = await getNewArrivalsAPI(limit);
      console.log('✅ fetchNewArrivals response:', response);
      return response.data;
    } catch (error) {
      console.error('❌ fetchNewArrivals error:', error);
      return rejectWithValue(error);
    }
  }
);

/**
 * Fetch sản phẩm bán chạy
 */
export const fetchBestSellers = createAsyncThunk(
  'products/fetchBestSellers',
  async (limit = 8, { rejectWithValue }) => {
    try {
      console.log('🚀 fetchBestSellers: Starting...');
      const response = await getBestSellersAPI(limit);
      console.log('✅ fetchBestSellers response:', response);
      return response.data;
    } catch (error) {
      console.error('❌ fetchBestSellers error:', error);
      return rejectWithValue(error);
    }
  }
);

/**
 * Fetch chi tiết sản phẩm theo slug
 */
export const fetchProductBySlug = createAsyncThunk(
  'products/fetchProductBySlug',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await getProductBySlugAPI(slug);
      console.log('fetchProductBySlug response:', response); // Debug
      // Response = { success, data: product }
      return response.data; 
    } catch (error) {
      console.error('fetchProductBySlug error:', error); // Debug
      return rejectWithValue(error);
    }
  }
);

/**
 * Fetch sản phẩm liên quan
 */
export const fetchRelatedProducts = createAsyncThunk(
  'products/fetchRelatedProducts',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await getRelatedProductsAPI(productId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// ==================== SLICE ====================


// ==================== SLICE ====================

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    // Update filters
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1; // Reset về trang 1
    },
    
    // Reset filters
    resetFilters: (state) => {
      state.filters = initialState.filters;
      state.pagination.page = 1;
    },
    
    // Set page
    setPage: (state, action) => {
      state.pagination.page = action.payload;
    },
    
    // Clear current product
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
      state.productError = null;
    },
    
    // Clear errors
    clearProductsError: (state) => {
      state.productsError = null;
    },
    clearProductError: (state) => {
      state.productError = null;
    },
  },
  
  extraReducers: (builder) => {
    // ========== Fetch Products ==========
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.productsLoading = true;
        state.productsError = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.productsLoading = false;
        state.products = action.payload.products;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.productsLoading = false;
        state.productsError = action.payload;
      })
      
    // ========== Fetch Featured Products ==========
      .addCase(fetchFeaturedProducts.pending, (state) => {
        console.log('⏳ Reducer: fetchFeaturedProducts.pending');
        state.featuredLoading = true;
      })
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        console.log('✅ Reducer: fetchFeaturedProducts.fulfilled');
        console.log('✅ Payload:', action.payload);
        console.log('✅ Payload type:', Array.isArray(action.payload));
        state.featuredLoading = false;
        state.featuredProducts = action.payload;
        console.log('✅ State updated, featuredProducts:', state.featuredProducts.length, 'items');
      })
      .addCase(fetchFeaturedProducts.rejected, (state, action) => {
        console.error('❌ Reducer: fetchFeaturedProducts.rejected', action.payload);
        state.featuredLoading = false;
      })
      
    // ========== Fetch New Arrivals ==========
      .addCase(fetchNewArrivals.pending, (state) => {
        console.log('⏳ Reducer: fetchNewArrivals.pending');
        state.newArrivalsLoading = true;
      })
      .addCase(fetchNewArrivals.fulfilled, (state, action) => {
        console.log('✅ Reducer: fetchNewArrivals.fulfilled, items:', action.payload?.length);
        state.newArrivalsLoading = false;
        state.newArrivals = action.payload;
      })
      .addCase(fetchNewArrivals.rejected, (state, action) => {
        console.error('❌ Reducer: fetchNewArrivals.rejected', action.payload);
        state.newArrivalsLoading = false;
      })
      
    // ========== Fetch Best Sellers ==========
      .addCase(fetchBestSellers.pending, (state) => {
        console.log('⏳ Reducer: fetchBestSellers.pending');
        state.bestSellersLoading = true;
      })
      .addCase(fetchBestSellers.fulfilled, (state, action) => {
        console.log('✅ Reducer: fetchBestSellers.fulfilled, items:', action.payload?.length);
        state.bestSellersLoading = false;
        state.bestSellers = action.payload;
      })
      .addCase(fetchBestSellers.rejected, (state, action) => {
        console.error('❌ Reducer: fetchBestSellers.rejected', action.payload);
        state.bestSellersLoading = false;
      })
      
    // ========== Fetch Product By Slug ==========
      .addCase(fetchProductBySlug.pending, (state) => {
        state.productLoading = true;
        state.productError = null;
      })
      .addCase(fetchProductBySlug.fulfilled, (state, action) => {
        state.productLoading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.productLoading = false;
        state.productError = action.payload;
      })
      
    // ========== Fetch Related Products ==========
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.relatedProducts = action.payload;
      });
  },
});

// ==================== EXPORTS ====================

// Actions
export const {
  setFilters,
  resetFilters,
  setPage,
  clearCurrentProduct,
  clearProductsError,
  clearProductError,
} = productSlice.actions;

// Selectors
export const selectProducts = (state) => state.products.products;
export const selectProductsLoading = (state) => state.products.productsLoading;
export const selectProductsError = (state) => state.products.productsError;

export const selectFeaturedProducts = (state) => state.products.featuredProducts;
export const selectFeaturedLoading = (state) => state.products.featuredLoading;

export const selectNewArrivals = (state) => state.products.newArrivals;
export const selectNewArrivalsLoading = (state) => state.products.newArrivalsLoading;

export const selectBestSellers = (state) => state.products.bestSellers;
export const selectBestSellersLoading = (state) => state.products.bestSellersLoading;

export const selectCurrentProduct = (state) => state.products.currentProduct;
export const selectProductLoading = (state) => state.products.productLoading;
export const selectProductError = (state) => state.products.productError;

export const selectRelatedProducts = (state) => state.products.relatedProducts;

export const selectFilters = (state) => state.products.filters;
export const selectPagination = (state) => state.products.pagination;
export const selectTotalPages = (state) => state.products.pagination.totalPages;
export const selectCurrentPage = (state) => state.products.pagination.page;

export default productSlice.reducer;