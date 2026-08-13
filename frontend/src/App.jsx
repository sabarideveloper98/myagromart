import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Layouts
import CustomerLayout from './components/layout/CustomerLayout';
import OwnerLayout from './components/layout/OwnerLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import OwnerLoginPage from './pages/auth/OwnerLoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Customer Pages
import HomePage from './pages/customer/HomePage';
import CatalogPage from './pages/customer/CatalogPage';
import CombosPage from './pages/customer/CombosPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderSuccessPage from './pages/customer/OrderSuccessPage';
import MyOrdersPage from './pages/customer/MyOrdersPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import ProfilePage from './pages/customer/ProfilePage';
import AIAssistantPage from './pages/customer/AIAssistantPage';

// Admin / Owner Pages
import AIKnowledgeBasePage from './pages/owner/AIKnowledgeBasePage';

// Owner Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import ProductListPage from './pages/owner/ProductListPage';
import ComboListPage from './pages/owner/ComboListPage';
import CategoryBrandListPage from './pages/owner/CategoryBrandListPage';
import OrderListPage from './pages/owner/OrderListPage';
import ReportsPage from './pages/owner/ReportsPage';

const App = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  return (
    <Routes>
      {/* ── Auth Routes (public) ── */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/owner/login"
        element={isAuthenticated ? <Navigate to="/owner/dashboard" replace /> : <OwnerLoginPage />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />}
      />
      <Route
        path="/forgot-password"
        element={isAuthenticated ? <Navigate to="/" replace /> : <ForgotPasswordPage />}
      />

      {/* ── Customer Routes (public storefront + protected account) ── */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/combos" element={<CombosPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/ai-advisor" element={<AIAssistantPage />} />

        {/* Protected customer routes */}
        <Route element={<ProtectedRoute allowedRoles={['customer', 'shop_owner', 'admin']} />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/my-orders" element={<MyOrdersPage />} />
          <Route path="/order/:id" element={<OrderTrackingPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* ── Shop Owner Routes (protected) ── */}
      <Route element={<ProtectedRoute allowedRoles={['shop_owner', 'admin']} />}>
        <Route element={<OwnerLayout />}>
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
          <Route path="/owner/products" element={<ProductListPage />} />
          <Route path="/owner/ai-knowledge-base" element={<AIKnowledgeBasePage />} />
          <Route path="/owner/combos" element={<ComboListPage />} />
          <Route path="/owner/categories-brands" element={<CategoryBrandListPage />} />
          <Route path="/owner/orders" element={<OrderListPage />} />
          <Route path="/owner/reports" element={<ReportsPage />} />
        </Route>
      </Route>

      {/* ── Catch-all: redirect to home ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
