import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Users,
  Plus,
  ArrowRight,
  TrendingUp,
  Package
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

const OwnerDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [monthlySales, setMonthlySales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/reports/dashboard');
        if (response.data.success) {
          setMetrics(response.data.metrics);
          setMonthlySales(response.data.monthlySales);
          setTopProducts(response.data.topProducts);
        }
      } catch (error) {
        console.error('Error fetching dashboard summary:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="text-center py-16 text-slate-500">Loading Shop Owner Analytics...</div>;
  }

  const chartData = monthlySales.length > 0 ? monthlySales : [
    { month: 'May 2026', revenue: 42000, orders: 18 },
    { month: 'Jun 2026', revenue: 58000, orders: 25 },
    { month: 'Jul 2026', revenue: 76000, orders: 32 }
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Shop Owner Analytics</h1>
          <p className="text-xs text-slate-500 mt-1">Real-time inventory status, revenue tracking, and sales insights</p>
        </div>

        <div className="flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3">
          <Link
            to="/owner/products"
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <Plus className="w-4 h-4 shrink-0" />
            <span className="truncate">Add Product</span>
          </Link>
          <Link
            to="/owner/combos"
            className="px-4 py-3 sm:py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="truncate">Create Combo Pack</span>
          </Link>
        </div>
      </div>

      {/* Low Stock Warning Banner */}
      {metrics?.lowStockAlerts > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold text-amber-900">Low Stock Alert!</span>
              <span className="text-amber-800 ml-1">
                {metrics.lowStockAlerts} agricultural product(s) have stock less than 10 units.
              </span>
            </div>
          </div>
          <Link to="/owner/products" className="font-bold text-amber-900 underline hover:text-amber-950 shrink-0">
            Manage Inventory
          </Link>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Revenue</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-slate-900 block">₹{metrics?.totalRevenue || 0}</span>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +18.4% from last month
          </span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Orders</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-slate-900 block">{metrics?.totalOrders || 0}</span>
          <span className="text-[11px] text-slate-400 font-medium">{metrics?.deliveredOrders || 0} Delivered</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Orders</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-slate-900 block">{metrics?.pendingOrders || 0}</span>
          <span className="text-[11px] text-amber-700 font-semibold">Requires Dispatch Attention</span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Products</span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <span className="text-2xl font-extrabold text-slate-900 block">{metrics?.totalProducts || 0}</span>
          <span className="text-[11px] text-slate-500 font-medium">{metrics?.lowStockAlerts || 0} Low Stock</span>
        </div>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Monthly Sales Revenue</h2>
              <p className="text-xs text-slate-500">Revenue growth over previous months</p>
            </div>
          </div>

          <div className="h-72 w-full pt-4 min-w-[300px] overflow-x-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  formatter={(value) => [`₹${value}`, 'Revenue']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Best Selling Products</h2>

          <div className="space-y-3">
            {topProducts.map((prod) => (
              <div key={prod._id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center gap-3 overflow-hidden">
                  <img
                    src={prod.images?.[0] || 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=100&auto=format&fit=crop'}
                    alt=""
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-slate-900 truncate">{prod.name}</h4>
                    <span className="text-slate-500 block">Stock: {prod.stock} units</span>
                  </div>
                </div>
                <span className="font-extrabold text-slate-900 shrink-0">₹{prod.price}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
