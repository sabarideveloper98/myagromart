import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCart } from '../../redux/slices/cartSlice';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ComboCard from '../../components/customer/ComboCard';
import { ProductCardSkeleton } from '../../components/common/LoadingSkeleton';
import { Sparkles, ShieldCheck } from 'lucide-react';

const CombosPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCombos = async () => {
      try {
        const response = await api.get('/combos');
        if (response.data.success) {
          setCombos(response.data.combos);
        }
      } catch (error) {
        console.error('Error fetching combos:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCombos();
  }, []);

  const handleAddToCart = async (combo) => {
    try {
      const response = await api.post('/cart/add', {
        comboId: combo._id,
        itemType: 'Combo',
        quantity: 1
      });
      if (response.data.success) {
        dispatch(setCart(response.data.cart));
        addToast(`Added "${combo.name}" to cart!`, 'success');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        addToast('Please sign in to add combo packs to your cart', 'info');
        navigate('/login');
      } else {
        addToast(error.response?.data?.message || 'Failed to add combo pack', 'error');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-emerald-600 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl">
        <div className="max-w-2xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-amber-200 fill-amber-200" />
            <span>EXCLUSIVELY CURATED FOR FARMERS</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Fertilizer & Crop Protection Combo Packs
          </h1>
          <p className="text-sm sm:text-base text-amber-100 leading-relaxed font-medium">
            Save up to 30% on bundled agricultural packages formulated by expert agronomists for high crop yields.
          </p>
        </div>
      </div>

      {/* Combos Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      ) : combos.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-slate-100">
          No combo packs available at the moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {combos.map((combo) => (
            <ComboCard key={combo._id} combo={combo} onAddToCart={handleAddToCart} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CombosPage;
