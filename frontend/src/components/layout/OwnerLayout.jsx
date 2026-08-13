import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import {
  LayoutDashboard,
  Package,
  Layers,
  Sparkles,
  ShoppingBag,
  BarChart3,
  LogOut,
  Store,
  Users,
  Sprout,
  Menu,
  X,
  Database,
  ChevronRight
} from 'lucide-react';

const OwnerLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // Close mobile menu when route changes
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/owner/login');
  };

  const navItems = [
    { label: 'Analytics Dashboard', path: '/owner/dashboard', icon: LayoutDashboard },
    { label: 'Products & Stock', path: '/owner/products', icon: Package },
    { label: 'Fertilizer Combos', path: '/owner/combos', icon: Sparkles },
    { label: 'AI Knowledge Base', path: '/owner/ai-knowledge-base', icon: Database },
    { label: 'Categories & Brands', path: '/owner/categories-brands', icon: Layers },
    { label: 'Order Management', path: '/owner/orders', icon: ShoppingBag },
    { label: 'Sales Reports', path: '/owner/reports', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-500/20">
            <Sprout className="w-5 h-5 stroke-[2.5]" />
          </div>
          <h1 className="text-lg font-extrabold tracking-tight text-white">
            Agro<span className="text-emerald-400">Owner</span>
          </h1>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-72 md:w-64 bg-slate-900 text-white shrink-0 flex flex-col justify-between border-r border-slate-800 transition-transform duration-300 ease-in-out z-50 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-500/20">
                <Sprout className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">
                  Agro<span className="text-emerald-400">Owner</span>
                </h1>
                <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-semibold block">
                  Shop Management
                </span>
              </div>
            </div>
            {/* Close button for mobile */}
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User badge */}
          <div className="p-4 mx-4 my-4 rounded-xl bg-slate-800/60 border border-slate-700/50 flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
              {user?.name?.charAt(0) || 'O'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-emerald-400 font-medium truncate">Verified Shop Owner</p>
            </div>
          </div>

          {/* Nav List */}
          <nav className="px-3 space-y-1.5 flex-1 mb-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4 text-emerald-200 shrink-0" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-800 space-y-2 shrink-0 bg-slate-900">
          <Link
            to="/catalog"
            className="w-full flex items-center justify-center sm:justify-start gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            <Store className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">Switch to Customer Store</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center sm:justify-start gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full min-w-0 flex flex-col md:overflow-y-auto">
        <div className="flex-1 p-4 md:p-8 mt-16 md:mt-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default OwnerLayout;
