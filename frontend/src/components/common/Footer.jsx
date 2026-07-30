import React from 'react';
import { Sprout, ShieldCheck, Truck, Headphones, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Trust badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-12 border-b border-slate-800">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">100% Genuine Products</h4>
              <p className="text-xs text-slate-400">Direct from certified manufacturers</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Doorstep Farmer Delivery</h4>
              <p className="text-xs text-slate-400">Fast delivery across rural PIN codes</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Fertilizer Combos</h4>
              <p className="text-xs text-slate-400">Curated high-yield bundle packs</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Agri Helpline Support</h4>
              <p className="text-xs text-slate-400">Expert guidance for crop health</p>
            </div>
          </div>
        </div>

        {/* Footer Main */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Agro<span className="text-emerald-400">Mart</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AgroMart is India's leading digital agricultural input marketplace offering high-quality fertilizers, seeds, pesticides, and fertilizer combo packs.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Categories</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/catalog?category=Fertilizers" className="hover:text-emerald-400 transition-colors">NPK & Bio Fertilizers</Link></li>
              <li><Link to="/catalog?category=Hybrid Seeds" className="hover:text-emerald-400 transition-colors">High Yield Seeds</Link></li>
              <li><Link to="/catalog?category=Pesticides" className="hover:text-emerald-400 transition-colors">Crop Protection & Fungicides</Link></li>
              <li><Link to="/catalog?category=Growth Promoters" className="hover:text-emerald-400 transition-colors">Plant Growth Promoters</Link></li>
              <li><Link to="/combos" className="hover:text-emerald-400 transition-colors">Fertilizer Combo Packs</Link></li>
            </ul>
          </div>

          {/* Brands */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Popular Brands</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><span className="hover:text-emerald-400 cursor-pointer">IFFCO Fertilizers</span></li>
              <li><span className="hover:text-emerald-400 cursor-pointer">Bayer CropScience</span></li>
              <li><span className="hover:text-emerald-400 cursor-pointer">Syngenta India</span></li>
              <li><span className="hover:text-emerald-400 cursor-pointer">Coromandel International</span></li>
              <li><span className="hover:text-emerald-400 cursor-pointer">Tata Rallis</span></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact & Support</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Toll-Free Agri Support:<br />
              <strong className="text-emerald-400 text-sm">1800-123-AGRO (2476)</strong>
            </p>
            <p className="text-xs text-slate-400">
              Email: support@agromart.com<br />
              Hours: Mon - Sat (8 AM - 8 PM)
            </p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 AgroMart Agricultural Platform. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-300 cursor-pointer">Returns & Refunds</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
