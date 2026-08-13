import React, { useState } from 'react';
import axios from 'axios';
import ProductCard from '../../components/customer/ProductCard';
import { Sparkles, Sprout, AlertCircle, CheckCircle, ShieldCheck, Database } from 'lucide-react';

const cropsList = [
  'Tomato', 'Chilli', 'Cotton', 'Paddy', 'Maize', 'Groundnut', 'Onion', 'Brinjal', 'Okra', 'Sugarcane', 'Other'
];

const API_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/$/, '') : '';

const AIAssistantPage = () => {
  const [categories, setCategories] = useState([]);
  const [commonSymptoms, setCommonSymptoms] = useState([]);
  const [category, setCategory] = useState('');
  const [issue, setIssue] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/categories`);
        if (data.success) {
          setCategories(data.categories || []);
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
    const fetchSymptoms = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/products/symptoms`);
        if (data.success) {
          setCommonSymptoms(data.symptoms);
        }
      } catch (err) {
        console.error('Failed to fetch symptoms:', err);
      }
    };
    fetchSymptoms();

  }, []);


  const handleSymptomToggle = (symptom) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalIssueText = issue.trim() + (selectedSymptoms.length > 0 ? ` Symptoms: ${selectedSymptoms.join(', ')}` : '');

    if (!finalIssueText) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post(`${API_URL}/api/ai/suggest`, {
        category,
        issue: finalIssueText,
        symptoms: selectedSymptoms
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please check if the AI is configured properly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-emerald-900 mb-4 flex justify-center items-center gap-3">
          <Sparkles className="w-8 h-8 text-emerald-500" />
          Agro AI Advisor
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto">
          Describe the problem with your crops or select symptoms. Our intelligent recommendation engine will analyze the issue and suggest the best treatments.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-emerald-900/5 p-6 md:p-10 mb-12 border border-emerald-100">
        <form onSubmit={handleSubmit} className="space-y-6">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-slate-700 font-semibold mb-2 text-md flex items-center gap-2">
                <Sprout className="w-5 h-5 text-emerald-600" /> Which Category?
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-3.5 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none text-slate-700 bg-white"
                required
              >
                <option value="" disabled>Select a category...</option>
                {categories.map(c => (
                  <option key={c._id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-2 text-md">
                Quick Select Symptoms (Optional)
              </label>
              <div className="flex flex-wrap gap-2">
                {commonSymptoms.map(symptom => (
                  <button
                    key={symptom}
                    type="button"
                    onClick={() => handleSymptomToggle(symptom)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${selectedSymptoms.includes(symptom) ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                  >
                    {symptom}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="issue" className="block text-slate-700 font-semibold mb-2 text-md">
              Describe the problem in detail
            </label>
            <textarea
              id="issue"
              rows="3"
              className="w-full border border-slate-300 rounded-xl p-4 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none text-slate-700"
              placeholder="e.g. My tomato plants have yellow leaves with brown spots starting from the bottom..."
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              disabled={loading}
            ></textarea>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading || (!issue.trim() && selectedSymptoms.length === 0) || !category}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-8 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-emerald-600/30"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" /> Get Recommendation
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 mb-8 rounded-r-xl flex gap-3 items-center">
          <AlertCircle className="w-6 h-6 text-rose-500 shrink-0" />
          <p className="text-sm text-rose-700 font-medium">{error}</p>
        </div>
      )}

      {result && (
        <div className="animate-fade-in-up space-y-8">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">

            {result.source === 'local' && (
              <div className="absolute top-0 right-0 bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
                <Database className="w-3 h-3" /> Offline DB Match
              </div>
            )}

            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                <CheckCircle className="w-7 h-7 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">
                  {result.issue}
                </h2>
                <div className="flex gap-3 items-center">
                  <span className="text-sm font-semibold text-emerald-700 bg-emerald-100/50 px-2.5 py-0.5 rounded-full">
                    Confidence: {result.confidence}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Analysis</h3>
                <p className="text-slate-700 leading-relaxed bg-white/50 p-4 rounded-xl border border-white">
                  {result.explanation}
                </p>
              </div>

              {result.recommendation && result.recommendation.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" /> Prevention & Care Tips
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-slate-700">
                    {result.recommendation.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-2">Recommended Products</h3>

            {result.products && result.products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {result.products.map(product => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-slate-50 rounded-xl p-8 text-center text-slate-500 border border-slate-200">
                <Sprout className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p>No specific products found in our catalog for this issue right now.</p>
                <p className="text-sm mt-1">Please try modifying your description.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistantPage;
