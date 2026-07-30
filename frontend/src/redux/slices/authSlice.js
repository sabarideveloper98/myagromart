import { createSlice } from '@reduxjs/toolkit';

const savedToken = localStorage.getItem('agromart_token');
const savedUser = localStorage.getItem('agromart_user')
  ? JSON.parse(localStorage.getItem('agromart_user'))
  : null;

const initialState = {
  token: savedToken || null,
  user: savedUser || null,
  isAuthenticated: !!savedToken,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      state.isAuthenticated = true;
      localStorage.setItem('agromart_token', token);
      localStorage.setItem('agromart_user', JSON.stringify(user));
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('agromart_user', JSON.stringify(state.user));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem('agromart_token');
      localStorage.removeItem('agromart_user');
    }
  }
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;
