import { createSlice } from '@reduxjs/toolkit';

/**
 * Cart Slice - Quản lý giỏ hàng
 */

// Load cart from localStorage
const loadCartFromStorage = () => {
  try {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
    return [];
  }
};

// Save cart to localStorage
const saveCartToStorage = (cart) => {
  try {
    localStorage.setItem('cart', JSON.stringify(cart));
  } catch (error) {
    console.error('Error saving cart to localStorage:', error);
  }
};

// Calculate totals
const calculateTotals = (items) => {
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const itemsCount = items.reduce((count, item) => count + item.quantity, 0);
  return { subtotal, itemsCount };
};

const initialState = {
  items: loadCartFromStorage(),
  subtotal: 0,
  itemsCount: 0,
  shippingFee: 0,
  discount: 0,
  total: 0,
};

// Tính totals ban đầu
const { subtotal, itemsCount } = calculateTotals(initialState.items);
initialState.subtotal = subtotal;
initialState.itemsCount = itemsCount;
initialState.total = subtotal + initialState.shippingFee - initialState.discount;

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Thêm sản phẩm vào giỏ
    addToCart: (state, action) => {
      const item = action.payload;
      const existingItem = state.items.find((i) => i.productId === item.productId);

      if (existingItem) {
        // Tăng số lượng nếu đã có trong giỏ
        existingItem.quantity += item.quantity;
      } else {
        // Thêm mới vào giỏ
        state.items.push(item);
      }

      // Recalculate totals
      const { subtotal, itemsCount } = calculateTotals(state.items);
      state.subtotal = subtotal;
      state.itemsCount = itemsCount;
      state.total = subtotal + state.shippingFee - state.discount;

      // Save to localStorage
      saveCartToStorage(state.items);
    },

    // Xóa sản phẩm khỏi giỏ
    removeFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item.productId !== productId);

      // Recalculate totals
      const { subtotal, itemsCount } = calculateTotals(state.items);
      state.subtotal = subtotal;
      state.itemsCount = itemsCount;
      state.total = subtotal + state.shippingFee - state.discount;

      // Save to localStorage
      saveCartToStorage(state.items);
    },

    // Cập nhật số lượng sản phẩm
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find((i) => i.productId === productId);

      if (item) {
        item.quantity = quantity;

        // Recalculate totals
        const { subtotal, itemsCount } = calculateTotals(state.items);
        state.subtotal = subtotal;
        state.itemsCount = itemsCount;
        state.total = subtotal + state.shippingFee - state.discount;

        // Save to localStorage
        saveCartToStorage(state.items);
      }
    },

    // Clear giỏ hàng
    clearCart: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.itemsCount = 0;
      state.shippingFee = 0;
      state.discount = 0;
      state.total = 0;

      // Clear localStorage
      localStorage.removeItem('cart');
    },

    // Set shipping fee
    setShippingFee: (state, action) => {
      state.shippingFee = action.payload;
      state.total = state.subtotal + state.shippingFee - state.discount;
    },

    // Set discount
    setDiscount: (state, action) => {
      state.discount = action.payload;
      state.total = state.subtotal + state.shippingFee - state.discount;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  setShippingFee,
  setDiscount,
} = cartSlice.actions;

export default cartSlice.reducer;
