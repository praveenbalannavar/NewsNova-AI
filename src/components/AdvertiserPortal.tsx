/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Megaphone, Plus, Sparkles, X, ExternalLink, ShieldCheck, DollarSign, Eye, MousePointerClick, Calendar, BarChart2 } from 'lucide-react';
import { Advertisement } from '../types';

interface AdvertiserPortalProps {
  onClose: () => void;
  user: any | null;
}

export default function AdvertiserPortal({ onClose, user }: AdvertiserPortalProps) {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // New ad form fields
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [duration, setDuration] = useState<number>(5);
  const [targetCategory, setTargetCategory] = useState('All');

  const categories = [
    'All', 'AI', 'Technology', 'Politics', 'Business', 'Finance', 'Sports', 'Cricket',
    'Entertainment', 'Movies', 'Science', 'Health', 'Education', 'World', 'India',
    'Karnataka', 'Lifestyle', 'Environment', 'Startups', 'Opinion'
  ];

  // Preset Unsplash images to make it super friendly
  const adPresets = [
    { name: 'Tech / AI Minimalist', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80' },
    { name: 'Modern Architecture / Corp', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
    { name: 'Gourmet Organic Coffee', url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80' },
    { name: 'Smart Home Gadgets', url: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80' },
    { name: 'Crypto FinTech Abstract', url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80' }
  ];

  const fetchAds = async () => {
    try {
      const res = await fetch('/api/ads');
      if (res.ok) {
        const data = await res.json();
        setAds(data.advertisements || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const handleSubmitAd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title || !companyName || !imageUrl || !linkUrl) {
      alert('Please fill out all advertisement details.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          companyName,
          imageUrl,
          linkUrl,
          duration,
          targetCategory
        })
      });

      if (res.ok) {
        setSubmitSuccess(true);
        setTitle('');
        setCompanyName('');
        setImageUrl('');
        setLinkUrl('');
        setDuration(5);
        setTargetCategory('All');
        fetchAds();
        setTimeout(() => setSubmitSuccess(false), 5000);
      } else {
        alert('Failed to place advertisement.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans overflow-y-auto" id="advertiser-portal-overlay">
      <div className="bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 relative space-y-8" id="advertiser-portal-card">
        
        {/* Close trigger button */}
        <button onClick={onClose} className="absolute top-6 right-6 p-1.5 hover:bg-slate-100 dark:hover:bg-[#151517] rounded-lg text-slate-400 transition-all cursor-pointer" id="close-adv-btn">
          <X className="h-5 w-5" />
        </button>

        {/* Portal Header */}
        <div className="space-y-2 border-b border-slate-100 dark:border-white/10 pb-5" id="adv-header">
          <div className="inline-flex bg-emerald-500/10 text-emerald-500 p-2.5 rounded-xl border border-emerald-500/20" id="adv-badge">
            <Megaphone className="h-5 w-5" />
          </div>
          <h2 className="text-xl md:text-2xl font-serif font-light text-slate-950 dark:text-white uppercase tracking-tight">
            NewsNova Self-Service Ad Hub
          </h2>
          <p className="text-xs text-slate-500 dark:text-gray-400 max-w-2xl leading-relaxed">
            Advertise your startup, service, or product directly to our hyper-engaged technology and business community. Monitor real-time CPM and CPC performance metrics natively.
          </p>
        </div>

        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="adv-layout-grid">
          
          {/* LEFT: Ad Submission Form */}
          <form onSubmit={handleSubmitAd} className="lg:col-span-5 space-y-5 bg-slate-50 dark:bg-[#0A0A0A] p-5 sm:p-6 rounded-2xl border border-slate-200/50 dark:border-white/5" id="adv-form">
            <h3 className="text-xs font-black text-slate-950 dark:text-white uppercase tracking-widest font-mono flex items-center gap-1.5 pb-2 border-b border-slate-200 dark:border-white/5">
              <Plus className="h-4 w-4 text-emerald-500" /> Place New Advertisement
            </h3>

            {submitSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/35 p-3.5 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-semibold animate-pulse" id="adv-submit-success">
                ★ Ad submitted successfully! It is now ACTIVE and live across your chosen channel.
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 dark:text-gray-500 uppercase tracking-wider block">Company/Brand Name</label>
              <input
                type="text"
                placeholder="e.g. Acme Corporation"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                className="w-full bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500"
                id="adv-input-company"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 dark:text-gray-500 uppercase tracking-wider block">Ad Headline / Title</label>
              <input
                type="text"
                placeholder="e.g. Build dynamic dashboards in 2 minutes"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500"
                id="adv-input-title"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 dark:text-gray-500 uppercase tracking-wider block">Destination Link URL</label>
              <input
                type="url"
                placeholder="e.g. https://acme.org/dashboard"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                required
                className="w-full bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500"
                id="adv-input-link"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 dark:text-gray-500 uppercase tracking-wider block">Target Channel</label>
                <select
                  value={targetCategory}
                  onChange={(e) => setTargetCategory(e.target.value)}
                  className="w-full bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500 cursor-pointer font-bold"
                  id="adv-select-category"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 dark:text-gray-500 uppercase tracking-wider block">Timer Interstitial</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500 cursor-pointer font-bold"
                  id="adv-select-duration"
                >
                  <option value={2}>2 Seconds (Short)</option>
                  <option value={3}>3 Seconds (Medium)</option>
                  <option value={5}>5 Seconds (Long)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-gray-500 uppercase tracking-wider block">Banner Image URL</label>
              <input
                type="url"
                placeholder="Paste any unsplash URL..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                required
                className="w-full bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500"
                id="adv-input-image"
              />

              {/* Presets Grid */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Or choose a preset visual:</span>
                <div className="flex flex-col gap-1 max-h-24 overflow-y-auto border border-slate-200/50 dark:border-white/5 rounded-lg p-1.5 bg-white dark:bg-[#0A0A0A]" id="adv-presets">
                  {adPresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`text-[10px] text-left px-2 py-1 rounded-md transition-all cursor-pointer ${imageUrl === preset.url ? 'bg-emerald-500/10 text-emerald-500 font-bold border border-emerald-500/20' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-[#151517]'}`}
                      id={`preset-btn-${idx}`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Model Cost Preview */}
            <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10 space-y-1" id="adv-billing-preview">
              <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-mono block">★ Pricing Model</span>
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-gray-400">
                <span>Cost Per Impression (CPM)</span>
                <span className="font-mono font-bold text-slate-800 dark:text-gray-200">$0.015 / view</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-gray-400">
                <span>Cost Per Click (CPC)</span>
                <span className="font-mono font-bold text-slate-800 dark:text-gray-200">$0.75 / click</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-black text-xs font-bold py-3 rounded-xl transition-all shadow-md uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              id="adv-submit-btn"
            >
              <Sparkles className="h-4 w-4" /> {loading ? 'Placing Ad...' : 'Place Advertisement'}
            </button>
          </form>

          {/* RIGHT: Live Directory & Performances */}
          <div className="lg:col-span-7 space-y-6" id="adv-analytics-view">
            <div className="flex items-center justify-between" id="adv-directory-header">
              <h3 className="text-xs font-black text-slate-950 dark:text-white uppercase tracking-widest font-mono flex items-center gap-1.5">
                <BarChart2 className="h-4 w-4 text-emerald-500" /> Live Ad placements Directory
              </h3>
              <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-500/10">
                ● LIVE PERFORMANCE
              </span>
            </div>

            {/* Performance Listings */}
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1" id="adv-listings">
              {ads.length === 0 ? (
                <div className="text-center p-12 bg-slate-50 dark:bg-[#0A0A0A] border border-dashed border-slate-200 dark:border-white/10 rounded-2xl text-slate-400 text-xs">
                  No active ad placements recorded. Use the left form to deploy the first advertisement!
                </div>
              ) : (
                ads.map((ad) => (
                  <div key={ad.id} className="p-4 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col sm:flex-row gap-4 hover:border-slate-300 dark:hover:border-white/20 transition-all shadow-xs" id={`ad-card-${ad.id}`}>
                    <img src={ad.imageUrl} alt={ad.title} className="w-full sm:w-28 h-20 object-cover rounded-xl bg-slate-100" />
                    
                    <div className="flex-1 space-y-3 flex flex-col justify-between" id="ad-card-details">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] text-emerald-500 font-bold font-mono uppercase bg-emerald-500/10 px-1.5 py-0.5 rounded">
                            {ad.targetCategory} Channel
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-gray-500 font-mono">
                            Ad ID: {ad.id}
                          </span>
                        </div>
                        <h4 className="text-xs font-black text-slate-950 dark:text-white uppercase leading-snug">{ad.title}</h4>
                        <p className="text-[11px] text-slate-500 dark:text-gray-400">By <strong className="text-slate-700 dark:text-gray-300">{ad.companyName}</strong> • Interstitial: {ad.duration}s</p>
                      </div>

                      {/* Performance Tickers */}
                      <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-[#151517] p-2.5 rounded-xl border border-slate-100 dark:border-white/5" id="ad-card-stats">
                        <div className="text-center">
                          <span className="text-[9px] text-slate-400 dark:text-gray-500 uppercase tracking-wider block font-medium">Impressions</span>
                          <span className="text-xs font-mono font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1 mt-0.5">
                            <Eye className="h-3 w-3 text-slate-400" /> {ad.impressions}
                          </span>
                        </div>
                        <div className="text-center">
                          <span className="text-[9px] text-slate-400 dark:text-gray-500 uppercase tracking-wider block font-medium">Clicks</span>
                          <span className="text-xs font-mono font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1 mt-0.5">
                            <MousePointerClick className="h-3 w-3 text-slate-400" /> {ad.clicks}
                          </span>
                        </div>
                        <div className="text-center border-l border-slate-200 dark:border-white/10">
                          <span className="text-[9px] text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block font-bold">Ad Spend</span>
                          <span className="text-xs font-mono font-black text-emerald-500 flex items-center justify-center gap-0.5 mt-0.5">
                            <DollarSign className="h-3 w-3" /> {ad.revenueGenerated.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
