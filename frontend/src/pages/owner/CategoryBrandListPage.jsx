import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import { Layers, Award, Plus, Trash2 } from 'lucide-react';

const CategoryBrandListPage = () => {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [brandModalOpen, setBrandModalOpen] = useState(false);

  const [catForm, setCatForm] = useState({ name: '', description: '', image: '' });
  const [brandForm, setBrandForm] = useState({ name: '', description: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, bRes] = await Promise.all([
        api.get('/categories'),
        api.get('/brands')
      ]);
      if (cRes.data.success) setCategories(cRes.data.categories);
      if (bRes.data.success) setBrands(bRes.data.brands);
    } catch (error) {
      console.error('Error fetching categories & brands:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/categories', catForm);
      if (response.data.success) {
        addToast('Category created!', 'success');
        setCatModalOpen(false);
        setCatForm({ name: '', description: '', image: '' });
        fetchData();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to create category', 'error');
    }
  };

  const handleAddBrand = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/brands', brandForm);
      if (response.data.success) {
        addToast('Brand created!', 'success');
        setBrandModalOpen(false);
        setBrandForm({ name: '', description: '' });
        fetchData();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to create brand', 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete category?')) return;
    try {
      const res = await api.delete(`/categories/${id}`);
      if (res.data.success) {
        addToast('Category deleted', 'info');
        fetchData();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete', 'error');
    }
  };

  const handleDeleteBrand = async (id) => {
    if (!window.confirm('Delete brand?')) return;
    try {
      const res = await api.delete(`/brands/${id}`);
      if (res.data.success) {
        addToast('Brand deleted', 'info');
        fetchData();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Categories & Brands Management</h1>
        <p className="text-xs text-slate-500 mt-1">Organize agricultural product catalog classifications and manufacturers</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Categories Section */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Layers className="w-5 h-5 text-emerald-600" />
              <span>Categories ({categories.length})</span>
            </div>
            <button
              onClick={() => setCatModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {categories.map((c) => (
              <div key={c._id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-900">{c.name}</h4>
                  <p className="text-slate-500 text-[11px]">{c.description}</p>
                </div>
                <button onClick={() => handleDeleteCategory(c._id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Brands Section */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Award className="w-5 h-5 text-emerald-600" />
              <span>Manufacturer Brands ({brands.length})</span>
            </div>
            <button
              onClick={() => setBrandModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Brand
            </button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {brands.map((b) => (
              <div key={b._id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-900">{b.name}</h4>
                  <p className="text-slate-500 text-[11px]">{b.description}</p>
                </div>
                <button onClick={() => handleDeleteBrand(b._id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Category Modal */}
      <Modal isOpen={catModalOpen} onClose={() => setCatModalOpen(false)} title="Add Category">
        <form onSubmit={handleAddCategory} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Category Name</label>
            <input
              type="text"
              required
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Description</label>
            <input
              type="text"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setCatModalOpen(false)} className="px-4 py-2 font-semibold text-slate-600">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl">Save Category</button>
          </div>
        </form>
      </Modal>

      {/* Add Brand Modal */}
      <Modal isOpen={brandModalOpen} onClose={() => setBrandModalOpen(false)} title="Add Brand">
        <form onSubmit={handleAddBrand} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Brand Name</label>
            <input
              type="text"
              required
              value={brandForm.name}
              onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Description</label>
            <input
              type="text"
              value={brandForm.description}
              onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setBrandModalOpen(false)} className="px-4 py-2 font-semibold text-slate-600">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl">Save Brand</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CategoryBrandListPage;
