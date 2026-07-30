import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  myOrders: [],
  allOrders: [],
  selectedOrder: null,
  loading: false,
  error: null
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    setMyOrders: (state, action) => {
      state.myOrders = action.payload;
    },
    setAllOrders: (state, action) => {
      state.allOrders = action.payload;
    },
    setSelectedOrder: (state, action) => {
      state.selectedOrder = action.payload;
    }
  }
});

export const { setMyOrders, setAllOrders, setSelectedOrder } = orderSlice.actions;
export default orderSlice.reducer;
