import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  products: [],
  combos: [],
  categories: [],
  brands: [],
  selectedProduct: null,
  filters: {
    search: '',
    category: '',
    brand: '',
    fertilizerType: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest'
  },
  page: 1,
  total: 0,
  pages: 1,
  loading: false,
  error: null
};

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    setProducts: (state, action) => {
      state.products = action.payload.products;
      state.total = action.payload.total;
      state.pages = action.payload.pages;
      state.page = action.payload.page;
    },
    setCombos: (state, action) => {
      state.combos = action.payload;
    },
    setCategories: (state, action) => {
      state.categories = action.payload;
    },
    setBrands: (state, action) => {
      state.brands = action.payload;
    },
    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = {
        search: '',
        category: '',
        brand: '',
        fertilizerType: '',
        minPrice: '',
        maxPrice: '',
        sortBy: 'newest'
      };
    }
  }
});

export const {
  setProducts,
  setCombos,
  setCategories,
  setBrands,
  setSelectedProduct,
  setFilters,
  resetFilters
} = productSlice.actions;

export default productSlice.reducer;
