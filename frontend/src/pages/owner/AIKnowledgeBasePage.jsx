import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Database, Upload, Plus, Edit2, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';

const AIKnowledgeBasePage = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('list');
  const [editingId, setEditingId] = useState(null); // 'list', 'add', 'import'
  const [formData, setFormData] = useState({
    crop: '', issue: '', issueCategory: 'Disease', symptoms: '', causes: '', recommendedCategories: '', recommendedActiveIngredients: '', prevention: '', explanation: ''
  });
  const [bulkData, setBulkData] = useState('');
  const [message, setMessage] = useState(null);

  const { token } = useSelector((state) => state.auth);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/admin/ai/issues', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIssues(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);


  const handleEditClick = (issue) => {
    setFormData({
      crop: issue.crop || '',
      issue: issue.issue || '',
      issueCategory: issue.issueCategory || 'Disease',
      symptoms: issue.symptoms ? issue.symptoms.join(', ') : '',
      causes: issue.causes ? issue.causes.join(', ') : '',
      recommendedCategories: issue.recommendedCategories ? issue.recommendedCategories.join(', ') : '',
      recommendedActiveIngredients: issue.recommendedActiveIngredients ? issue.recommendedActiveIngredients.join(', ') : '',
      prevention: issue.prevention ? issue.prevention.join(', ') : '',
      explanation: issue.explanation || ''
    });
    setEditingId(issue._id);
    setActiveTab('add');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        symptoms: formData.symptoms.split(',').map(s => s.trim()).filter(Boolean),
        causes: formData.causes.split(',').map(s => s.trim()).filter(Boolean),
        recommendedCategories: formData.recommendedCategories.split(',').map(s => s.trim()).filter(Boolean),
        recommendedActiveIngredients: formData.recommendedActiveIngredients.split(',').map(s => s.trim()).filter(Boolean),
        prevention: formData.prevention.split(',').map(s => s.trim()).filter(Boolean),
      };

      if (editingId) {
        await axios.put(`/api/admin/ai/issues/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessage({ type: 'success', text: 'Issue updated successfully' });
      } else {
        await axios.post('/api/admin/ai/issues', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessage({ type: 'success', text: 'Issue added successfully' });
      }
      setFormData({ crop: '', issue: '', issueCategory: 'Disease', symptoms: '', causes: '', recommendedCategories: '', recommendedActiveIngredients: '', prevention: '', explanation: '' });
      setEditingId(null);
      fetchIssues();
      setActiveTab('list');
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Error adding issue' });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this issue?')) {
      try {
        await axios.delete(`/api/admin/ai/issues/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchIssues();
      } catch (error) {
        alert('Error deleting issue');
      }
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    try {
      const jsonData = JSON.parse(bulkData);
      const res = await axios.post('/api/admin/ai/issues/bulk', jsonData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ type: 'success', text: res.data.message });
      setBulkData('');
      fetchIssues();
      setActiveTab('list');
    } catch (error) {
      setMessage({ type: 'error', text: 'Invalid JSON format or Server Error' });
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Database className="w-8 h-8 text-emerald-600" />
          <div>
            <h2 className="text-xl font-bold text-slate-800">AI Knowledge Base</h2>
            <p className="text-sm text-slate-500">Manage crop issues for the local recommendation engine</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setActiveTab('list'); setEditingId(null); }}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'list' ? 'bg-emerald-100 text-emerald-700' : 'bg-white border text-slate-600 hover:bg-slate-50'}`}
          >
            Issues List
          </button>
          <button
            onClick={() => { setActiveTab('add'); setEditingId(null); setFormData({ crop: '', issue: '', issueCategory: 'Disease', symptoms: '', causes: '', recommendedCategories: '', recommendedActiveIngredients: '', prevention: '', explanation: '' }); }}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1 ${activeTab === 'add' ? 'bg-emerald-600 text-white' : 'bg-white border text-slate-600 hover:bg-slate-50'}`}
          >
            {editingId ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {editingId ? 'Edit Issue' : 'Add Issue'}
          </button>
          <button
            onClick={() => { setActiveTab('import'); setEditingId(null); }}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1 ${activeTab === 'import' ? 'bg-blue-600 text-white' : 'bg-white border text-slate-600 hover:bg-slate-50'}`}
          >
            <Upload className="w-4 h-4" /> Bulk Import
          </button>
        </div>
      </div>

      <div className="p-6">
        {message && (
          <div className={`p-4 mb-6 rounded-lg flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            {message.text}
          </div>
        )}

        {activeTab === 'list' && (
          <div>
            {loading ? (
              <p className="text-center py-8 text-slate-500">Loading knowledge base...</p>
            ) : issues.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed rounded-xl border-slate-200">
                <Database className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-700">Knowledge Base is Empty</h3>
                <p className="text-slate-500 mb-4">You have no crop issues registered. Gemini will be used exclusively until local data is added.</p>
                <button onClick={() => setActiveTab('import')} className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors">Import Seed Data</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="p-4 rounded-tl-lg font-semibold">Crop</th>
                      <th className="p-4 font-semibold">Issue Name</th>
                      <th className="p-4 font-semibold">Category</th>
                      <th className="p-4 font-semibold">Matched Ingredients</th>
                      <th className="p-4 font-semibold text-right rounded-tr-lg">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {issues.map(issue => (
                      <tr key={issue._id} className="hover:bg-slate-50 transition-colors group">
                        <td className="p-4 text-sm font-medium text-slate-800">{issue.crop}</td>
                        <td className="p-4 text-sm text-slate-600 font-semibold">{issue.issue}</td>
                        <td className="p-4 text-sm text-slate-500">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{issue.issueCategory}</span>
                        </td>
                        <td className="p-4 text-sm text-slate-500 max-w-[200px] truncate">
                          {issue.recommendedActiveIngredients.join(', ')}
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button onClick={() => handleEditClick(issue)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(issue._id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'add' && (
          <form onSubmit={handleAddSubmit} className="space-y-6 max-w-3xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Crop Name</label>
                <input type="text" name="crop" value={formData.crop} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="e.g. Tomato" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Issue / Disease Name</label>
                <input type="text" name="issue" value={formData.issue} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="e.g. Leaf Curl Virus" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select name="issueCategory" value={formData.issueCategory} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none">
                  <option>Disease</option><option>Pest</option><option>Nutrient Deficiency</option><option>Fungal</option><option>Bacterial</option><option>Viral</option><option>Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Symptoms (Comma separated)</label>
              <textarea name="symptoms" value={formData.symptoms} onChange={handleInputChange} rows="2" className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Yellow leaves, curling upward, stunted growth"></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Recommended Active Ingredients (Comma separated)</label>
              <input type="text" name="recommendedActiveIngredients" value={formData.recommendedActiveIngredients} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Imidacloprid, Thiamethoxam" />
              <p className="text-xs text-slate-500 mt-1">This is crucial for matching actual products in the store during fallback.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Explanation</label>
              <textarea name="explanation" value={formData.explanation} onChange={handleInputChange} rows="3" className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Detailed explanation for the customer..."></textarea>
            </div>

            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors">
              {editingId ? 'Update Issue' : 'Save Issue to Knowledge Base'}
            </button>
          </form>
        )}

        {activeTab === 'import' && (
          <form onSubmit={handleBulkImport} className="space-y-4 max-w-4xl">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800 text-sm mb-4">
              <p className="font-semibold mb-1">Bulk Import Instructions:</p>
              <p>Paste a valid JSON array of objects representing crop issues. Example:</p>
              <pre className="mt-2 bg-blue-100 p-3 rounded text-xs overflow-x-auto">
                {`[
  {
    "crop": "Tomato",
    "issue": "Leaf Curl Virus",
    "issueCategory": "Viral",
    "symptoms": ["Leaves curling", "Yellowing"],
    "recommendedActiveIngredients": ["Imidacloprid"]
  }
]`}
              </pre>
            </div>
            <div>
              <textarea
                value={bulkData}
                onChange={(e) => setBulkData(e.target.value)}
                rows="15"
                className="w-full border border-slate-300 rounded-lg p-4 font-mono text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="Paste JSON array here..."
                required
              ></textarea>
            </div>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-8 rounded-lg transition-colors flex items-center gap-2">
              <Upload className="w-4 h-4" /> Import Data
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AIKnowledgeBasePage;
