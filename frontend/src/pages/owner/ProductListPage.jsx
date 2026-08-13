import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  Upload,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  X
} from 'lucide-react';

const ProductListPage = () => {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProdId, setSelectedProdId] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    description: '',
    category: [],
    brand: '',
    fertilizerType: 'General',
    price: '',
    discountPrice: '',
    stock: '',
    unit: '1 Kg',
    composition: '',
    usageInstructions: '',
    suitableCrops: '',
    problemsSolved: [],
    isFeatured: false,
    imageUrls: ''
  });

  const [imageFile, setImageFile] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        api.get('/products?limit=100'),
        api.get('/categories'),
        api.get('/brands')
      ]);

      if (prodRes.data.success) setProducts(prodRes.data.products);
      if (catRes.data.success) setCategories(catRes.data.categories);
      if (brandRes.data.success) setBrands(brandRes.data.brands);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setSelectedProdId(null);
    setForm({
      name: '',
      sku: `SKU-${Date.now().toString().slice(-6)}`,
      description: '',
      category: categories.length > 0 ? [categories[0]._id] : [],
      brand: brands[0]?._id || '',
      fertilizerType: 'General',
      price: '',
      discountPrice: '',
      stock: '20',
      unit: '1 Kg',
      composition: '',
      usageInstructions: '',
      suitableCrops: 'Paddy, Wheat, Vegetables',
      problemsSolved: [],
      isFeatured: false,
      imageUrls: ''
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (prod) => {
    setIsEditing(true);
    setSelectedProdId(prod._id);
    setForm({
      name: prod.name,
      sku: prod.sku,
      description: prod.description,
      category: Array.isArray(prod.category) ? prod.category.map(c => c._id || c) : (prod.category ? [prod.category._id || prod.category] : []),
      brand: prod.brand?._id || prod.brand,
      fertilizerType: prod.fertilizerType || 'General',
      price: prod.price,
      discountPrice: prod.discountPrice || '',
      stock: prod.stock,
      unit: prod.unit || '1 Kg',
      composition: prod.composition || '',
      usageInstructions: prod.usageInstructions || '',
      suitableCrops: prod.suitableCrops?.join(', ') || '',
      problemsSolved: prod.problemsSolved || [],
      isFeatured: prod.isFeatured || false,
      imageUrls: prod.images?.[0] || ''
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploadingImage(true);

    try {
      const formData = new FormData();
      Object.keys(form).forEach((key) => {
        if (key === 'category' || key === 'problemsSolved') {
          formData.append(key, JSON.stringify(form[key]));
        } else {
          formData.append(key, form[key]);
        }
      });

      if (imageFile) {
        formData.append('images', imageFile);
      }

      let res;
      if (isEditing) {
        res = await api.put(`/products/${selectedProdId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        res = await api.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (res.data.success) {
        addToast(`Product ${isEditing ? 'updated' : 'created'} successfully!`, 'success');
        setModalOpen(false);
        fetchProducts();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to save product', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const response = await api.delete(`/products/${id}`);
      if (response.data.success) {
        addToast('Product deleted', 'info');
        fetchProducts();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete product', 'error');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Product Management</h1>
          <p className="text-xs text-slate-500 mt-1">Manage inventory, upload images to Cloudinary, track stock levels</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto justify-center px-4 py-3 sm:py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span className="truncate">Add New Product</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <input
          type="text"
          placeholder="Filter by product name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-4 pr-9 text-xs"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
      </div>

      {/* Responsive Product List (Cards for Mobile, Table for Desktop) */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
        
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
                <th className="p-4">Product Details</th>
                <th className="p-4">Category</th>
                <th className="p-4">Fertilizer Type</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="6" className="p-6 text-center text-slate-400">Loading products...</td></tr>
              ) : filteredProducts.length === 0 ? (
                <tr><td colSpan="6" className="p-6 text-center text-slate-400">No products found.</td></tr>
              ) : (
                filteredProducts.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.images?.[0] || 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=100&auto=format&fit=crop'}
                          alt=""
                          className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0"
                        />
                        <div>
                          <span className="font-bold text-slate-900 block line-clamp-1">{prod.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">SKU: {prod.sku} | Unit: {prod.unit}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 font-semibold text-slate-700">
                      {Array.isArray(prod.category) 
                        ? prod.category.map(c => c.name).join(', ') 
                        : (prod.category?.name || 'General')}
                    </td>

                    <td className="p-4 font-medium text-slate-600">
                      <span className="bg-slate-100 px-2 py-0.5 rounded-md text-[10px]">{prod.fertilizerType}</span>
                    </td>

                    <td className="p-4 font-extrabold text-slate-900">
                      ₹{prod.discountPrice > 0 ? prod.discountPrice : prod.price}
                      {prod.discountPrice > 0 && <span className="text-[10px] text-slate-400 line-through block">₹{prod.price}</span>}
                    </td>

                    <td className="p-4">
                      {prod.stock === 0 ? (
                        <span className="bg-rose-100 text-rose-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                          Out of Stock
                        </span>
                      ) : prod.stock <= 10 ? (
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3 shrink-0" /> {prod.stock} left
                        </span>
                      ) : (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                          {prod.stock} in stock
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenEditModal(prod)}
                        className="p-2 sm:p-1.5 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Edit Product"
                      >
                        <Edit2 className="w-4 h-4 sm:w-4 sm:h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod._id)}
                        className="p-2 sm:p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4 sm:w-4 sm:h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-100">
          {loading ? (
            <div className="p-6 text-center text-slate-400 text-sm">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-sm">No products found.</div>
          ) : (
            filteredProducts.map((prod) => (
              <div key={prod._id} className="p-4 flex flex-col gap-3">
                <div className="flex gap-3">
                  <img
                    src={prod.images?.[0] || 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=100&auto=format&fit=crop'}
                    alt=""
                    className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 truncate text-sm">{prod.name}</h3>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap gap-1">
                      <span className="font-mono">SKU: {prod.sku}</span>
                      <span>•</span>
                      <span>{prod.unit}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm">
                        ₹{prod.discountPrice > 0 ? prod.discountPrice : prod.price}
                      </span>
                      {prod.discountPrice > 0 && (
                        <span className="text-[10px] text-slate-400 line-through">₹{prod.price}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-1 bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
                    <span className="bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-sm truncate max-w-[100px]">
                      {Array.isArray(prod.category) ? prod.category.map(c => c.name).join(', ') : (prod.category?.name || 'General')}
                    </span>
                    <span className="bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-sm">
                      {prod.fertilizerType}
                    </span>
                  </div>

                  <div className="shrink-0">
                    {prod.stock === 0 ? (
                      <span className="bg-rose-100 text-rose-800 text-[10px] font-extrabold px-2 py-1 rounded-lg">Out of Stock</span>
                    ) : prod.stock <= 10 ? (
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-1 rounded-lg flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> {prod.stock} left
                      </span>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded-lg">{prod.stock} in stock</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 mt-1">
                  <button
                    onClick={() => handleOpenEditModal(prod)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 font-bold text-xs rounded-xl transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(prod._id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 text-rose-700 bg-rose-50 hover:bg-rose-100 font-bold text-xs rounded-xl transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isEditing ? 'Edit Product' : 'Add New Product'}
        maxWidth="max-w-2xl w-full"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs max-h-[70vh] overflow-y-auto px-1 sm:max-h-full sm:px-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Product Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">SKU Code</label>
              <input
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Categories (Cmd/Ctrl + Click)</label>
              <select
                multiple
                value={form.category}
                onChange={(e) => setForm({ ...form, category: Array.from(e.target.selectedOptions, option => option.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 h-24"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Brand</label>
              <select
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              >
                {brands.map((b) => (
                  <option key={b._id} value={b._id}>{b.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Fertilizer Type</label>
              <select
                value={form.fertilizerType}
                onChange={(e) => setForm({ ...form, fertilizerType: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              >
                <option value="Organic">Organic</option>
                <option value="Chemical">Chemical</option>
                <option value="Bio-fertilizer">Bio-fertilizer</option>
                <option value="Micronutrient">Micronutrient</option>
                <option value="Soil Conditioner">Soil Conditioner</option>
                <option value="Seeds">Seeds</option>
                <option value="Pesticide">Pesticide</option>
                <option value="Growth Promoter">Growth Promoter</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Original Price (₹)</label>
              <input
                type="number"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Discount Price (₹)</label>
              <input
                type="number"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Stock Quantity</label>
              <input
                type="number"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            ></textarea>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Symptoms / Problems Solved (Press Enter to add)</label>
            <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex flex-wrap gap-2 items-center min-h-[46px]">
              {form.problemsSolved.map((tag, idx) => (
                <span key={idx} className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                  {tag}
                  <button 
                    type="button" 
                    onClick={() => {
                      const newTags = [...form.problemsSolved];
                      newTags.splice(idx, 1);
                      setForm({ ...form, problemsSolved: newTags });
                    }} 
                    className="hover:text-rose-600 focus:outline-none"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                placeholder="Type symptom and press Enter..."
                className="bg-transparent border-none outline-none text-xs flex-1 min-w-[150px] placeholder:text-slate-400"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = e.target.value.trim();
                    if (val && !form.problemsSolved.includes(val)) {
                      setForm({ ...form, problemsSolved: [...form.problemsSolved, val] });
                      e.target.value = '';
                    }
                  }
                }}
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Add symptoms or diseases this product resolves (e.g., "Yellow leaves", "Fungus").</span>
          </div>

          {/* Cloudinary Image Upload input */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <label className="font-bold text-slate-700 block">Product Image Upload (Cloudinary direct stream)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700"
            />
            <span className="text-[10px] text-slate-400 block">Or specify image URL fallback:</span>
            <input
              type="text"
              placeholder="https://..."
              value={form.imageUrls}
              onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-xl p-2"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isFeatured"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <label htmlFor="isFeatured" className="font-bold text-slate-700">Display as Featured Product on Home Page</label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadingImage}
              className="px-5 py-2 rounded-xl font-bold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {uploadingImage ? 'Uploading...' : isEditing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProductListPage;
