import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCart } from '../../redux/slices/cartSlice';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ProductCard from '../../components/customer/ProductCard';
import ComboCard from '../../components/customer/ComboCard';
import {
  Sprout,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  Award,
  CheckCircle2,
  ChevronRight,
  Leaf
} from 'lucide-react';

const HomePage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [combos, setCombos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, comboRes, catRes] = await Promise.all([
          api.get('/products?limit=8&isFeatured=true'),
          api.get('/combos'),
          api.get('/categories')
        ]);

        if (prodRes.data.success) setFeaturedProducts(prodRes.data.products);
        if (comboRes.data.success) setCombos(comboRes.data.combos);
        if (catRes.data.success) setCategories(catRes.data.categories);
      } catch (error) {
        console.error('Error fetching home page data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddToCart = async (item, itemType = 'Product') => {
    try {
      const payload = itemType === 'Combo'
        ? { comboId: item._id, itemType: 'Combo', quantity: 1 }
        : { productId: item._id, itemType: 'Product', quantity: 1 };

      const response = await api.post('/cart/add', payload);
      if (response.data.success) {
        dispatch(setCart(response.data.cart));
        addToast(`Added "${item.name}" to cart!`, 'success');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        addToast('Please sign in to add items to your cart', 'info');
        navigate('/login');
      } else {
        addToast(error.response?.data?.message || 'Failed to add item to cart', 'error');
      }
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-900 via-emerald-800 to-slate-900 text-white py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
        {/* Background glow & leaf SVG graphics */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/30 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold text-emerald-200">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>India's #1 Agricultural Products & Combo Sales Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Empowering Farmers with <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300">Premium Inputs & Combos</span>
            </h1>

            <p className="text-base sm:text-lg text-emerald-100/80 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Buy 100% genuine fertilizers, hybrid seeds, bio-stimulants, and curated fertilizer combo packs delivered straight to your farm door.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <Link
                to="/catalog"
                className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-emerald-500/30 hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
              >
                <span>Shop All Products</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/combos"
                className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-2xl backdrop-blur-md transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300" />
                <span>Explore Combo Packs</span>
              </Link>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-emerald-700/40 text-center lg:text-left">
              <div>
                <span className="block text-2xl sm:text-3xl font-extrabold text-white">100%</span>
                <span className="text-xs text-emerald-200/70 font-medium">Verified Authentic</span>
              </div>
              <div>
                <span className="block text-2xl sm:text-3xl font-extrabold text-white">25% OFF</span>
                <span className="text-xs text-emerald-200/70 font-medium">On Fertilizer Combos</span>
              </div>
              <div>
                <span className="block text-2xl sm:text-3xl font-extrabold text-white">4.9 ★</span>
                <span className="text-xs text-emerald-200/70 font-medium">Farmer Satisfaction</span>
              </div>
            </div>
          </div>

          {/* Hero Banner Feature Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md rounded-3xl bg-slate-900/80 border border-emerald-500/30 p-4 shadow-2xl backdrop-blur-xl">
              <img
                src="https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&auto=format&fit=crop"
                alt="AgroMart Products"
                className="w-full h-72 object-cover rounded-2xl"
              />
              <div className="p-4 space-y-2 text-left">
                <span className="bg-amber-400 text-slate-950 font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full inline-block">
                  High Yield Protection Pack
                </span>
                <h3 className="text-lg font-bold text-white">Paddy Crop Yield & Protection Bundle</h3>
                <p className="text-xs text-slate-300">
                  Includes NPK 19:19:19, Bayer Nativo Fungicide & Chelated Zinc EDTA.
                </p>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xl font-extrabold text-amber-300">₹1,599 <span className="text-xs text-slate-400 line-through">₹2,000</span></span>
                  <Link to="/combos" className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
                    <span>View Deal</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Explore by Category</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">High quality agricultural inputs for all crop types</p>
          </div>
          <Link to="/catalog" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/catalog?category=${encodeURIComponent(cat.name)}`}
              className="group bg-white rounded-2xl p-4 border border-slate-100 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all text-center space-y-3"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 overflow-hidden group-hover:scale-110 transition-transform">
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=300&auto=format&fit=crop'}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Fertilizer Combo Packs Showcase */}
      {combos.length > 0 && (
        <section className="bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-transparent py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-amber-700 bg-amber-100 px-3 py-1 rounded-full text-xs font-bold mb-1">
                  <Sparkles className="w-3.5 h-3.5 fill-amber-700" />
                  <span>SPECIAL BUNDLE DISCOUNTS</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Featured Fertilizer Combo Packs
                </h2>
              </div>
              <Link to="/combos" className="text-sm font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1">
                <span>View All Combos</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {combos.map((combo) => (
                <ComboCard
                  key={combo._id}
                  combo={combo}
                  onAddToCart={(item) => handleAddToCart(item, 'Combo')}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Trending Agricultural Products</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Top-rated fertilizers, seeds, and protection products</p>
          </div>
          <Link to="/catalog" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
            <span>Browse Catalog</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((prod) => (
            <ProductCard
              key={prod._id}
              product={prod}
              onAddToCart={(item) => handleAddToCart(item, 'Product')}
            />
          ))}
        </div>
      </section>

      {/* Trust & Quality Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold">Are you a Certified Shop Owner or Supplier?</h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Partner with AgroMart to sell your verified agricultural inputs, manage stock, create fertilizer combo bundles, and reach thousands of farmers nationwide.
            </p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-lg"
              >
                <span>Register as Shop Owner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="w-full md:w-auto shrink-0 bg-slate-800/80 p-6 rounded-2xl border border-slate-700 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Real-time Stock Tracking</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Revenue & Analytics Dashboard</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Integrated Razorpay Payments</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
