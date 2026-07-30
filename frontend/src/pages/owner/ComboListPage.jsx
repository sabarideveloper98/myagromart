import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import { Sparkles, Plus, Trash2, Edit2, CheckCircle2, Search } from 'lucide-react';

const ComboListPage = () => {
  const { addToast } = useToast();
  const [combos, setCombos] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [productSearch, setProductSearch] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    originalPrice: '',
    comboPrice: '',
    stock: '15',
    targetCrop: 'Paddy / Rice',
    selectedProducts: [], // [{ product: id, quantity: 1 }]
    imageUrls: ''
  });

  const fetchCombos = async () => {
    setLoading(true);
    try {
      const [cRes, pRes] = await Promise.all([
        api.get('/combos'),
        api.get('/products?limit=100')
      ]);
      if (cRes.data.success) setCombos(cRes.data.combos);
      if (pRes.data.success) setProducts(pRes.data.products);
    } catch (error) {
      console.error('Error fetching combos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCombos();
  }, []);

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setSelectedId(null);
    setProductSearch('');
    setForm({
      name: '🌱 High-Yield Fertilizer Combo Pack',
      description: 'Curated agricultural pack for maximum crop yield.',
      originalPrice: '',
      comboPrice: '1499',
      stock: '15',
      targetCrop: 'All Crops',
      selectedProducts: products.slice(0, 2).map((p) => ({ product: p._id, quantity: 1 })),
      imageUrls: ''
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (combo) => {
    setIsEditing(true);
    setSelectedId(combo._id);
    setProductSearch('');
    setForm({
      name: combo.name,
      description: combo.description,
      originalPrice: combo.originalPrice || '',
      comboPrice: combo.comboPrice,
      stock: combo.stock,
      targetCrop: combo.targetCrop,
      selectedProducts: combo.products.map(p => ({
        product: p.product?._id || p.product,
        quantity: p.quantity
      })),
      imageUrls: combo.images?.[0] || ''
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleProductToggle = (productId) => {
    const exists = form.selectedProducts.find((p) => p.product === productId);
    if (exists) {
      setForm({
        ...form,
        selectedProducts: form.selectedProducts.filter((p) => p.product !== productId)
      });
    } else {
      setForm({
        ...form,
        selectedProducts: [...form.selectedProducts, { product: productId, quantity: 1 }]
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.selectedProducts.length === 0) {
      addToast('Please select at least 1 product for the combo pack', 'error');
      return;
    }

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('comboPrice', Number(form.comboPrice));
      formData.append('originalPrice', Number(form.originalPrice));
      formData.append('stock', Number(form.stock));
      formData.append('targetCrop', form.targetCrop);
      formData.append('products', JSON.stringify(form.selectedProducts));

      if (imageFile) {
        formData.append('images', imageFile);
      } else if (form.imageUrls) {
        formData.append('images', form.imageUrls);
      }

      let res;
      if (isEditing) {
        res = await api.put(`/combos/${selectedId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        res = await api.post('/combos', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (res.data.success) {
        addToast(`Combo pack ${isEditing ? 'updated' : 'created'}!`, 'success');
        setModalOpen(false);
        fetchCombos();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to save combo pack', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this combo pack?')) return;
    try {
      const response = await api.delete(`/combos/${id}`);
      if (response.data.success) {
        addToast('Combo pack removed', 'info');
        fetchCombos();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete combo', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Combo Packs</h1>
          <p className="text-xs text-slate-500 mt-1">Bundle products together to create special offers</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto justify-center px-4 py-3 sm:py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span className="truncate">Create Combo Pack</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-slate-400">Loading combo packs...</div>
        ) : combos.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 bg-white rounded-3xl border border-slate-100">
            No combo packs found. Create one now!
          </div>
        ) : (
          combos.map((combo) => (
            <div key={combo._id} className="bg-white p-6 rounded-3xl border border-amber-100 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-3 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 fill-amber-700" />
                  SAVE {combo.savingsPercentage}% BUNDLE
                </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(combo)}
                      className="p-1 text-slate-400 hover:text-amber-600 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(combo._id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">{combo.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{combo.description}</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 space-y-1 text-xs">
                <span className="font-bold text-slate-700 block">Included Items:</span>
                {combo.products?.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-600">
                    <span>• {item.product?.name || 'Agri Item'}</span>
                    <span className="font-bold">x{item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <span className="text-lg font-extrabold text-slate-900">₹{combo.comboPrice}</span>
                  <span className="text-xs text-slate-400 line-through ml-2">₹{combo.originalPrice}</span>
                </div>
                <span className="text-xs font-bold text-emerald-600">Stock: {combo.stock}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Combo Modal */}
      <Modal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={isEditing ? "Edit Combo Pack" : "Create Combo Pack"} 
        maxWidth="max-w-2xl w-full"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs max-h-[70vh] overflow-y-auto px-1 sm:max-h-full sm:px-0">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Combo Pack Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Description</label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1 text-[11px]">MRP Price (₹)</label>
              <input
                type="number"
                required
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                placeholder="Required"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1 text-[11px]">Bundle Offer Price (₹)</label>
              <input
                type="number"
                required
                value={form.comboPrice}
                onChange={(e) => setForm({ ...form, comboPrice: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1 text-[11px]">Stock Quantity</label>
              <input
                type="number"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>

          {/* Product Multi-select */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="font-bold text-slate-700 block">Select Products to Include in Bundle:</label>
            <div className="relative mb-2">
              <input
                type="text"
                placeholder="Search products..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-2 border border-slate-200 rounded-2xl p-3 bg-slate-50">
              {products
                .filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()))
                .map((prod) => {
                const isSelected = form.selectedProducts.some((p) => p.product === prod._id);
                return (
                  <div
                    key={prod._id}
                    onClick={() => handleProductToggle(prod._id)}
                    className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between transition-colors ${
                      isSelected ? 'bg-amber-100 border-amber-300 font-bold text-amber-900' : 'bg-white border-slate-200'
                    }`}
                  >
                    <span>{prod.name} (₹{prod.price})</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-700" />}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="font-bold text-slate-700 block text-[11px]">Combo Image Upload</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="w-full text-[10px] text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-amber-500 file:text-slate-950 hover:file:bg-amber-600"
            />
            <span className="text-[10px] text-slate-400 block mt-1">Or image URL:</span>
            <input
              type="text"
              placeholder="https://..."
              value={form.imageUrls}
              onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button type="submit" disabled={uploadingImage} className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl">
              {uploadingImage ? 'Saving...' : 'Save Combo Pack'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ComboListPage;
