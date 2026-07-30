import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  cart: { items: [], totalAmount: 0 },
  loading: false,
  error: null
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart: (state, action) => {
      state.cart = action.payload || { items: [], totalAmount: 0 };
    },
    clearCartState: (state) => {
      state.cart = { items: [], totalAmount: 0 };
    }
  }
});

export const { setCart, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
