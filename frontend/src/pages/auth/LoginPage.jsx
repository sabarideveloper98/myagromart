import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../redux/slices/authSlice';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Sprout, Mail, Lock, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/auth/login', form);
      if (response.data.success) {
        if (response.data.user.role !== 'customer') {
          addToast('This login page is only for customers.', 'error');
          setLoading(false);
          return;
        }

        dispatch(setCredentials({
          token: response.data.token,
          user: response.data.user
        }));

        addToast(`Welcome back, ${response.data.user.name}!`, 'success');
        navigate('/catalog');
      }
    } catch (error) {
      if (error.response?.data?.requiresVerification) {
        addToast('Account requires verification. Redirecting to OTP page...', 'info');
        navigate(`/verify-otp?email=${encodeURIComponent(form.email)}`);
      } else {
        addToast(error.response?.data?.message || 'Invalid login credentials', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setForm({ email: 'customer@agromart.com', password: 'customer123' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12 relative overflow-hidden">
      {/* Glow background */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 sm:p-10 space-y-6 relative z-10 border border-slate-100">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md">
              <Sprout className="w-6 h-6 stroke-[2.5]" />
            </div>
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Agro<span className="text-emerald-600">Mart</span>
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">Customer Sign In</h1>
          <p className="text-xs text-slate-500">Access your customer portal</p>
        </div>

        {/* Demo Account Quick-Fill Buttons */}
        <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Quick Demo Sign In:</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={handleDemoFill}
              className="px-2.5 py-1.5 bg-slate-800 text-white rounded-xl font-bold text-[11px] hover:bg-slate-900 transition-colors"
            >
              Customer Demo Sign In
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@agromart.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-hidden focus:border-emerald-500"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-700">Password</label>
              <Link to="/forgot-password" className="text-emerald-600 font-semibold hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-xs focus:outline-hidden focus:border-emerald-500"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 text-sm transition-all active:scale-95"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Don't have an AgroMart account?{' '}
          <Link to="/register" className="font-bold text-emerald-600 hover:underline">
            Sign Up Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
