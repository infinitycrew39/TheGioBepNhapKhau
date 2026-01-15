import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productReducer from './slices/productSlice';
import cartReducer from './slices/cartSlice';
import adminProductReducer from './slices/adminProductSlice';

/**
 * Redux Store Configuration
 * Sử dụng Redux Toolkit để quản lý state toàn cục
 */
const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    adminProducts: adminProductReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Tắt warning cho non-serializable values
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;
