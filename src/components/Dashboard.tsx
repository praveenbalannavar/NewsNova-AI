/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { 
  Settings, Users, Newspaper, BarChart3, Trash2, Edit, Calendar, 
  CheckCircle2, AlertTriangle, Search, UserCheck, ShieldCheck, 
  DollarSign, Activity, FileText, ArrowUpRight, TrendingUp, HelpCircle
} from 'lucide-react';
import { Article, User, SiteStats, UserRole } from '../types';

interface DashboardProps {
  user: User | null;
  onBack: () => void;
  allArticles: Article[];
  onRefreshArticles: () => void;
  initialDraft?: Partial<Article> | null;
  onClearInitialDraft?: () => void;
}

export default function Dashboard({
  user,
  onBack,
  allArticles,
  onRefreshArticles,
  initialDraft,
  onClearInitialDraft
}: DashboardProps) {
  // Access check
  const isAuthorized = user && ['Owner', 'Admin', 'Editor', 'Journalist'].includes(user.role);
  const hasAdminAccess = user && ['Owner', 'Admin'].includes(user.role);

  // Tabs
  const [activeTab, setActiveTab] = useState<'analytics' | 'articles' | 'users' | 'settings' | 'owner'>('analytics');

  // Owner Ad State
  const [ads, setAds] = useState<any[]>([]);

  // Stats
  const [stats, setStats] = useState<SiteStats | null>(null);

  // Search / Filters
  const [articleSearch, setArticleSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // User list
  const [users, setUsers] = useState<User[]>([]);

  // Article Editor Modal/Drawer state
  const [showEditor, setShowEditor] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);

  // Fact check report drawer
  const [factCheckReport, setFactCheckReport] = useState<any | null>(null);
  const [isFactChecking, setIsFactChecking] = useState(false);

  useEffect(() => {
    if (initialDraft) {
      setEditingArticle(initialDraft);
      setShowEditor(true);
      setActiveTab('articles');
      if (onClearInitialDraft) {
        onClearInitialDraft();
      }
    }
  }, [initialDraft]);

  useEffect(() => {
    if (!user) return;

    // Fetch site analytics
    const fetchAnalytics = async () => {
      try {
        const res = await fetch('/api/admin/analytics', {
          headers: { 'Authorization': `Bearer ${user.id}` }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchAnalytics();

    // Fetch user directory
    const fetchUsers = async () => {
      try {
        const res = await fetch('/api/admin/users', {
          headers: { 'Authorization': `Bearer ${user.id}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUsers(data.users || []);
        }
      } catch (err) {
        console.error(err);
      }
    };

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

    if (hasAdminAccess) {
      fetchUsers();
    }
    if (user.role === 'Owner') {
      fetchAds();
    }
  }, [user, activeTab]);

  // Handle Owner Ad Status toggle
  const handleToggleAdStatus = async (adId: string, currentStatus: 'active' | 'paused' | 'pending') => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    try {
      const res = await fetch(`/api/admin/ads/${adId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.id}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        const data = await res.json();
        setAds(prev => prev.map(ad => ad.id === adId ? data.advertisement : ad));
        
        // Re-fetch site analytics to sync new revenue bases
        const statsRes = await fetch('/api/admin/analytics', { headers: { 'Authorization': `Bearer ${user.id}` } });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData.stats);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Owner Ad Deletion
  const handleDeleteAd = async (adId: string) => {
    if (!confirm('Are you sure you want to permanently delete this advertiser slot?')) return;
    try {
      const res = await fetch(`/api/admin/ads/${adId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.id}` }
      });
      if (res.ok) {
        setAds(prev => prev.filter(ad => ad.id !== adId));
        
        // Re-fetch site analytics
        const statsRes = await fetch('/api/admin/analytics', { headers: { 'Authorization': `Bearer ${user.id}` } });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData.stats);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user || !['Owner', 'Admin', 'Editor', 'Journalist'].includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl text-center space-y-6" id="dashboard-denied">
        <div className="inline-flex bg-rose-50 dark:bg-rose-950/20 p-4 rounded-full border border-rose-100/50 text-rose-600 animate-bounce">
          <AlertTriangle className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-bold text-slate-950 dark:text-white uppercase tracking-tight">Access Prohibited</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
          The news platform’s secure Owner Dashboard has strict Role-Based Access Control (RBAC). 
          Your account role <strong>({user?.role || 'Guest'})</strong> is not authorized to access this administration panel.
        </p>
        <button onClick={onBack} className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 rounded-xl shadow-md transition-all uppercase tracking-wider">
          Return to Platform
        </button>
      </div>
    );
  }

  // Handle user suspension toggle
  const handleToggleSuspend = async (targetUserId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${targetUserId}/suspend`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.id}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(prev => prev.map(u => u.id === targetUserId ? data.user : u));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle user role updates
  const handleRoleChange = async (targetUserId: string, newRole: UserRole) => {
    try {
      const res = await fetch(`/api/admin/users/${targetUserId}/role`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.id}`
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(prev => prev.map(u => u.id === targetUserId ? data.user : u));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Run AI Fact-Checking check against drafts
  const handleFactCheckDraft = async (draftContent: string) => {
    if (!draftContent || draftContent.trim() === '') {
      alert('Draft content is empty. Please enter draft content to fact-check.');
      return;
    }
    setIsFactChecking(true);
    setFactCheckReport(null);
    try {
      const res = await fetch('/api/ai/editorial/factcheck', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.id}`
        },
        body: JSON.stringify({ content: draftContent })
      });
      if (res.ok) {
        const data = await res.json();
        setFactCheckReport(data.report);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsFactChecking(false);
    }
  };

  // Article creation/editing submission
  const handleSaveArticle = async (e: FormEvent) => {
    e.preventDefault();
    const endpoint = editingArticle?.id 
      ? `/api/admin/articles/${editingArticle.id}` 
      : '/api/admin/articles';
    const method = editingArticle?.id ? 'PUT' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.id}`
        },
        body: JSON.stringify(editingArticle)
      });

      if (res.ok) {
        setShowEditor(false);
        setEditingArticle(null);
        setFactCheckReport(null);
        onRefreshArticles();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save article.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to delete this news article? This action cannot be undone.')) return;
    try {
      const res = await fetch(`/api/admin/articles/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.id}` }
      });
      if (res.ok) {
        onRefreshArticles();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered lists
  const filteredArticles = allArticles.filter(art => 
    art.title.toLowerCase().includes(articleSearch.toLowerCase()) ||
    art.category.toLowerCase().includes(articleSearch.toLowerCase()) ||
    art.author.toLowerCase().includes(articleSearch.toLowerCase())
  );

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10 space-y-8" id="dashboard-layout">
      
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800" id="dashboard-title-section">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 p-3 rounded-2xl flex items-center justify-center shadow-md">
            <Settings className="h-6 w-6 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-950 dark:text-white uppercase tracking-tight font-sans">
              Editorial Board Console
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              Welcome, {user.name} ({user.role}) • Security State: <span className="text-emerald-500 font-bold font-mono">RBAC SECURED</span>
            </p>
          </div>
        </div>

        <button onClick={onBack} className="bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs transition-all uppercase tracking-wider">
          ← Exit Boardroom
        </button>
      </div>

      {/* Primary Dashboard Subtabs */}
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-900 pb-1 overflow-x-auto scrollbar-none" id="dashboard-tabs">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all uppercase tracking-wider shrink-0 ${
            activeTab === 'analytics'
              ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-sm'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900'
          }`}
          id="tab-analytics"
        >
          <BarChart3 className="h-4 w-4" /> Live Analytics
        </button>
        <button
          onClick={() => setActiveTab('articles')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all uppercase tracking-wider shrink-0 ${
            activeTab === 'articles'
              ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-sm'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900'
          }`}
          id="tab-articles"
        >
          <Newspaper className="h-4 w-4" /> Articles Desk
        </button>
        {hasAdminAccess && (
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all uppercase tracking-wider shrink-0 ${
              activeTab === 'users'
                ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
            id="tab-users"
          >
            <Users className="h-4 w-4" /> User Registry
          </button>
        )}
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all uppercase tracking-wider shrink-0 ${
            activeTab === 'settings'
              ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-sm'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900'
          }`}
          id="tab-settings"
        >
          <Settings className="h-4 w-4" /> Platform AdSettings
        </button>
        {user.role === 'Owner' && (
          <button
            onClick={() => setActiveTab('owner')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all uppercase tracking-wider shrink-0 border border-amber-500/20 ${
              activeTab === 'owner'
                ? 'bg-amber-500 text-black shadow-sm font-black'
                : 'text-amber-500 hover:bg-amber-500/10'
            }`}
            id="tab-owner"
          >
            <ShieldCheck className="h-4 w-4" /> ★ Owner Desk
          </button>
        )}
      </div>

      {/* TAB CONTENT: ANALYTICS */}
      {activeTab === 'analytics' && stats && (
        <div className="space-y-6" id="analytics-tab-content">
          
          {/* Top KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="analytics-kpi-grid">
            
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between" id="kpi-live">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Concurrent Users</span>
                <h3 className="text-2xl font-black font-mono text-slate-950 dark:text-white flex items-center gap-2">
                  {stats.liveUsers} <span className="animate-pulse h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                </h3>
                <p className="text-[10px] text-slate-500">Real-time page views</p>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 p-3 rounded-xl">
                <Activity className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between" id="kpi-views">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Total Pageviews</span>
                <h3 className="text-2xl font-black font-mono text-slate-950 dark:text-white">{stats.articleViews.toLocaleString()}</h3>
                <p className="text-[10px] text-slate-500 flex items-center gap-0.5 text-emerald-600">
                  <TrendingUp className="h-3 w-3" /> +12.5% this week
                </p>
              </div>
              <div className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 p-3 rounded-xl">
                <FileText className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between" id="kpi-subs">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Premium Growth</span>
                <h3 className="text-2xl font-black font-mono text-slate-950 dark:text-white">+{stats.subscriberGrowth}%</h3>
                <p className="text-[10px] text-slate-500">Active monthly subscriptions</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/20 text-purple-600 p-3 rounded-xl">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl flex items-center justify-between" id="kpi-revenue">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Est. Ads Revenue</span>
                <h3 className="text-2xl font-black font-mono text-slate-950 dark:text-white">₹{stats.revenue.toFixed(2)}</h3>
                <p className="text-[10px] text-slate-500">Google AdSense + Sponsors</p>
              </div>
              <div className="bg-amber-50 dark:bg-amber-950/20 text-amber-600 p-3 rounded-xl">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>

          </div>

          {/* Visual SVG Graphs & Charting Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="analytics-visuals">
            {/* Traffic Sources Chart (SVG Based) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl space-y-4" id="traffic-sources-box">
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest font-mono">Traffic Channel Share</h4>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6" id="traffic-chart-container">
                {/* Custom animated SVG donut ring chart */}
                <div className="relative h-44 w-44 flex items-center justify-center" id="svg-donut-wrapper">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="10" />
                    {/* Direct 40% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#6366f1" strokeWidth="10" strokeDasharray="100.5 151" strokeDashoffset="0" />
                    {/* Google 35% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#10b981" strokeWidth="10" strokeDasharray="87.9 163.4" strokeDashoffset="-100.5" />
                    {/* Social 15% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f59e0b" strokeWidth="10" strokeDasharray="37.6 213.6" strokeDashoffset="-188.4" />
                    {/* Newsletter 10% */}
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#ec4899" strokeWidth="10" strokeDasharray="25.1 226.1" strokeDashoffset="-226" />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-xl font-extrabold font-mono text-slate-800 dark:text-white">100%</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wide">Channels</span>
                  </div>
                </div>

                {/* Legend list */}
                <div className="space-y-3 flex-1 w-full" id="traffic-chart-legend">
                  {stats.trafficSources.map((ts, idx) => {
                    const colors = ['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-pink-500'];
                    return (
                      <div key={ts.source} className="flex items-center justify-between text-xs" id={`traffic-legend-${idx}`}>
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                          <span className={`h-3 w-3 rounded-full ${colors[idx]}`}></span>
                          <span className="font-medium">{ts.source}</span>
                        </div>
                        <span className="font-bold font-mono text-slate-800 dark:text-slate-100">{ts.value}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Top Categories Bar chart (SVG Based) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl space-y-4" id="top-categories-chart-box">
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest font-mono">Top Performing Verticals</h4>
              <div className="space-y-4 pt-2" id="categories-chart-list">
                {stats.topCategories.map((cat, idx) => {
                  const maxCount = Math.max(...stats.topCategories.map(c => c.count));
                  const percentage = (cat.count / maxCount) * 100;
                  const barColors = ['bg-indigo-600', 'bg-purple-600', 'bg-emerald-600', 'bg-rose-600'];
                  return (
                    <div key={cat.category} className="space-y-1.5" id={`category-bar-${idx}`}>
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{cat.category} News</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">{cat.count} published articles</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${barColors[idx % barColors.length]} rounded-full transition-all duration-1000`} 
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT: ARTICLES DESK */}
      {activeTab === 'articles' && (
        <div className="space-y-6" id="articles-tab-content">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4" id="articles-desk-toolbar">
            
            {/* Search filter */}
            <div className="w-full sm:max-w-xs relative" id="article-desk-search-wrapper">
              <input
                type="text"
                placeholder="Search articles catalog..."
                value={articleSearch}
                onChange={(e) => setArticleSearch(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900 border-none pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-hidden text-slate-800 dark:text-slate-200"
                id="article-catalog-search-input"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            </div>

            {/* Create article trigger */}
            <button
              onClick={() => {
                setEditingArticle({
                  title: '',
                  summary: '',
                  content: '',
                  category: 'Technology',
                  author: user.name,
                  readTime: '4 min read',
                  image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
                  isDraft: false,
                  isFeatured: false,
                  tags: ['Technology']
                });
                setFactCheckReport(null);
                setShowEditor(true);
              }}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition-all uppercase tracking-wider"
              id="new-article-btn"
            >
              + Create New Article
            </button>
          </div>

          {/* Articles Catalog Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs" id="articles-table-wrapper">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                    <th className="p-4 font-bold">Article Headline</th>
                    <th className="p-4 font-bold">Category</th>
                    <th className="p-4 font-bold">Author</th>
                    <th className="p-4 font-bold">Date / State</th>
                    <th className="p-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60" id="article-rows">
                  {filteredArticles.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-10 text-center text-slate-400">No articles match your search parameters.</td>
                    </tr>
                  ) : (
                    filteredArticles.map((art) => (
                      <tr key={art.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors" id={`row-art-${art.id}`}>
                        <td className="p-4 max-w-sm md:max-w-md">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden shrink-0">
                              <img src={art.image} alt="pic" className="h-full w-full object-cover" />
                            </div>
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{art.title}</span>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                                <span>{art.views} Views</span>
                                <span>•</span>
                                <span>{art.likes} Likes</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-medium">
                            {art.category}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-slate-700 dark:text-slate-300">{art.author}</td>
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-mono text-[10px]">{new Date(art.publishedAt).toLocaleDateString()}</span>
                            {art.isDraft ? (
                              <span className="text-[10px] text-amber-600 font-semibold uppercase font-mono">DRAFT</span>
                            ) : (
                              <span className="text-[10px] text-emerald-600 font-semibold uppercase font-mono">PUBLISHED</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button 
                              onClick={() => {
                                setEditingArticle(art);
                                setFactCheckReport(null);
                                setShowEditor(true);
                              }}
                              className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                              id={`edit-art-${art.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteArticle(art.id)}
                              className="p-1.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-lg transition-colors"
                              id={`delete-art-${art.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: USER REGISTRY */}
      {activeTab === 'users' && hasAdminAccess && (
        <div className="space-y-6" id="users-tab-content">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4" id="users-toolbar">
            <div className="w-full sm:max-w-xs relative" id="user-search-wrapper">
              <input
                type="text"
                placeholder="Search staff & subscribers..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-900 border-none pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-hidden text-slate-800 dark:text-slate-200"
                id="user-search-input"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs" id="users-table-wrapper">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                    <th className="p-4 font-bold">User Profile</th>
                    <th className="p-4 font-bold">Email Address</th>
                    <th className="p-4 font-bold">Platform Role</th>
                    <th className="p-4 font-bold">Joined At</th>
                    <th className="p-4 font-bold text-right">Actions / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60" id="user-rows">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors" id={`row-user-${u.id}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={u.avatar} alt="avatar" className="h-8 w-8 rounded-lg object-cover" />
                          <span className="font-bold text-slate-800 dark:text-slate-200">{u.name}</span>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-slate-600 dark:text-slate-400">{u.email}</td>
                      <td className="p-4">
                        {/* Role selection dropdown if has administrative control */}
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                          className="bg-slate-100 dark:bg-slate-800 border-none rounded py-1 px-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-indigo-500"
                          id={`role-select-${u.id}`}
                        >
                          <option value="Subscriber">Subscriber</option>
                          <option value="Journalist">Journalist</option>
                          <option value="Editor">Editor</option>
                          <option value="Admin">Admin</option>
                          <option value="Owner">Owner</option>
                        </select>
                      </td>
                      <td className="p-4 font-mono text-slate-500">{new Date(u.joinedAt).toLocaleDateString()}</td>
                      <td className="p-4 text-right">
                        {u.role === 'Owner' ? (
                          <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 px-2.5 py-1 rounded font-bold uppercase font-mono">Protected</span>
                        ) : (
                          <button
                            onClick={() => handleToggleSuspend(u.id)}
                            className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all ${
                              u.isSuspended 
                                ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 hover:bg-emerald-100' 
                                : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 hover:bg-rose-100'
                            }`}
                            id={`suspend-btn-${u.id}`}
                          >
                            {u.isSuspended ? 'Restore Access' : 'Suspend Account'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PLATFORM SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl space-y-6" id="settings-tab-content">
          <div className="space-y-1.5">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest font-mono">Monetization Ad Placements</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Define the visual locations of Google AdSense placements to maximize news revenue without compromising readability.
            </p>
          </div>

          <div className="space-y-4 pt-2" id="monetization-toggles">
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/80" id="placement-top">
              <div className="space-y-0.5">
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">Top Leaderboard Banner</span>
                <span className="text-[11px] text-slate-500">Displays 728x90 banner right below the weather ticker widget.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/80" id="placement-side">
              <div className="space-y-0.5">
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">Sidebar Rectangular Display Ad</span>
                <span className="text-[11px] text-slate-500">Displays a 300x250 visual ad block in the sidebar layout of the Reader view.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/80" id="placement-inter">
              <div className="space-y-0.5">
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">Inline Editorial Paragraph Ads</span>
                <span className="text-[11px] text-slate-500">Inserts clean native sponsored text boxes directly in-between paragraphs 3 and 4 of articles.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: OWNER DESK */}
      {activeTab === 'owner' && user.role === 'Owner' && (
        <div className="space-y-8" id="owner-tab-content">
          
          {/* Executive Header Banner */}
          <div className="bg-linear-to-r from-amber-950/45 via-slate-900 to-indigo-950/45 border-2 border-amber-500/20 p-6 rounded-3xl space-y-2 relative overflow-hidden shadow-2xl" id="owner-banner">
            <div className="absolute top-0 right-0 bg-amber-500 text-black text-[9px] font-mono font-black uppercase px-3 py-1 rounded-bl-xl tracking-widest animate-pulse">
              ★ SYSTEM ROOT VERIFIED
            </div>
            <h2 className="text-lg md:text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
              <span className="text-amber-400">★</span> NewsNova Executive Ownership Desk
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
              As the platform Owner, you have complete administrative control over advertising slots, monetized CTR metrics, revenue tracking, and direct absolute override power over all news content categories.
            </p>
          </div>

          {/* Owner Monetization KPIs Grid */}
          {(() => {
            // Calculate dynamic totals from ads list
            const totalImpressions = ads.reduce((sum, ad) => sum + (ad.impressions || 0), 0);
            const totalClicks = ads.reduce((sum, ad) => sum + (ad.clicks || 0), 0);
            
            // Ad Spend CPC: $0.75, CPM: $15.00 CPM ($0.015 per impression)
            const adCpmRev = totalImpressions * 0.015;
            const adCpcRev = totalClicks * 0.75;
            const baseRevenue = 4230.50;
            const totalEarnings = baseRevenue + adCpmRev + adCpcRev;
            
            const averageCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

            return (
              <div className="space-y-8" id="owner-statistics-view">
                
                {/* Metrics Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="owner-metrics-grid">
                  
                  {/* Total Earnings */}
                  <div className="bg-slate-950 border border-amber-500/10 p-5 rounded-2xl flex items-center justify-between" id="owner-kpi-earnings">
                    <div className="space-y-1">
                      <span className="text-[10px] text-amber-500 uppercase tracking-widest font-black font-mono">Gross Earnings</span>
                      <h3 className="text-xl md:text-2xl font-black font-mono text-white">
                        ${totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </h3>
                      <p className="text-[10px] text-slate-400">Base ($4,230.50) + CPM & CPC ads</p>
                    </div>
                    <div className="bg-amber-500/15 text-amber-400 p-3 rounded-xl border border-amber-500/25">
                      <DollarSign className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Ad Impressions */}
                  <div className="bg-slate-950 border border-emerald-500/10 p-5 rounded-2xl flex items-center justify-between" id="owner-kpi-impressions">
                    <div className="space-y-1">
                      <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-black font-mono">Ad Impressions</span>
                      <h3 className="text-xl md:text-2xl font-black font-mono text-white">
                        {totalImpressions.toLocaleString()}
                      </h3>
                      <p className="text-[10px] text-slate-400">Rate: $0.015 / impression</p>
                    </div>
                    <div className="bg-emerald-500/15 text-emerald-400 p-3 rounded-xl border border-emerald-500/25">
                      <Activity className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Ad Clicks */}
                  <div className="bg-slate-950 border border-indigo-500/10 p-5 rounded-2xl flex items-center justify-between" id="owner-kpi-clicks">
                    <div className="space-y-1">
                      <span className="text-[10px] text-indigo-400 uppercase tracking-widest font-black font-mono">Ad Click-Throughs</span>
                      <h3 className="text-xl md:text-2xl font-black font-mono text-white">
                        {totalClicks.toLocaleString()}
                      </h3>
                      <p className="text-[10px] text-slate-400">Rate: $0.75 / user click</p>
                    </div>
                    <div className="bg-indigo-500/15 text-indigo-400 p-3 rounded-xl border border-indigo-500/25">
                      <ArrowUpRight className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Avg CTR */}
                  <div className="bg-slate-950 border border-purple-500/10 p-5 rounded-2xl flex items-center justify-between" id="owner-kpi-ctr">
                    <div className="space-y-1">
                      <span className="text-[10px] text-purple-400 uppercase tracking-widest font-black font-mono">Click-Through Rate</span>
                      <h3 className="text-xl md:text-2xl font-black font-mono text-white">
                        {averageCtr.toFixed(2)}%
                      </h3>
                      <p className="text-[10px] text-slate-400">Total conversion efficiency</p>
                    </div>
                    <div className="bg-purple-500/15 text-purple-400 p-3 rounded-xl border border-purple-500/25">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                  </div>

                </div>

                {/* ADVERTISING SLOT MANAGER TABLE */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl" id="owner-ads-manager">
                  <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider font-mono text-slate-900 dark:text-white">
                        Active Sponsored Advertisements Slots
                      </h3>
                      <p className="text-[11px] text-slate-500">Enable, disable, pause or delete user-generated advertisement blocks live on the platform</p>
                    </div>
                    <div className="text-[11px] font-mono text-emerald-500 font-bold bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1 rounded border border-emerald-500/10">
                      CPM Rate: $15.00/k • CPC Rate: $0.75
                    </div>
                  </div>

                  {ads.length === 0 ? (
                    <div className="p-10 text-center text-slate-400" id="no-ads-owner">
                      No advertisements are currently configured on the server. Advertisers can buy placements using the Advertiser Portal.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-700 dark:text-gray-300">
                        <thead className="bg-slate-100/50 dark:bg-slate-950 font-mono text-[10px] text-slate-500 uppercase border-b dark:border-white/5">
                          <tr>
                            <th className="p-4">Sponsor/Company</th>
                            <th className="p-4">Placement / Headline</th>
                            <th className="p-4">Audience Target</th>
                            <th className="p-4">Impressions</th>
                            <th className="p-4">Clicks</th>
                            <th className="p-4">Revenue Earned</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                          {ads.map((ad: any) => {
                            const adRev = (ad.impressions || 0) * 0.015 + (ad.clicks || 0) * 0.75;
                            const ctr = ad.impressions > 0 ? ((ad.clicks || 0) / ad.impressions) * 100 : 0;
                            return (
                              <tr key={ad.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/30">
                                <td className="p-4 font-bold text-slate-900 dark:text-white">
                                  {ad.companyName}
                                </td>
                                <td className="p-4">
                                  <div className="space-y-0.5 max-w-xs">
                                    <span className="font-medium text-slate-900 dark:text-slate-200 block truncate">{ad.title}</span>
                                    <a href={ad.linkUrl} target="_blank" rel="referrer" className="text-[10px] text-blue-500 font-mono hover:underline truncate block">
                                      {ad.linkUrl}
                                    </a>
                                  </div>
                                </td>
                                <td className="p-4">
                                  <span className="bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-md text-[10px] font-bold text-slate-600 dark:text-slate-400">
                                    {ad.targetCategory}
                                  </span>
                                </td>
                                <td className="p-4 font-mono font-medium text-slate-900 dark:text-white">
                                  {ad.impressions || 0}
                                </td>
                                <td className="p-4 font-mono font-medium text-slate-900 dark:text-white">
                                  {ad.clicks || 0} <span className="text-[10px] text-slate-400 font-normal">({ctr.toFixed(1)}% CTR)</span>
                                </td>
                                <td className="p-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                  ${adRev.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="p-4">
                                  <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider font-mono ${
                                    ad.status === 'active' 
                                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  }`}>
                                    {ad.status}
                                  </span>
                                </td>
                                <td className="p-4 text-right space-x-2">
                                  <button
                                    onClick={() => handleToggleAdStatus(ad.id, ad.status)}
                                    className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                                      ad.status === 'active'
                                        ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 hover:bg-amber-100'
                                        : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 hover:bg-emerald-100'
                                    }`}
                                    id={`toggle-ad-${ad.id}`}
                                  >
                                    {ad.status === 'active' ? 'Pause Ad' : 'Activate Ad'}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAd(ad.id)}
                                    className="bg-rose-50 dark:bg-rose-950/25 text-rose-600 hover:bg-rose-100 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                                    id={`delete-ad-${ad.id}`}
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* OWNER DIRECT NEWS CONTENT OVERRIDES */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-6" id="owner-content-overrides">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b dark:border-white/5 pb-4">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider font-mono text-slate-900 dark:text-white">
                        Absolute News Content Override Panel
                      </h3>
                      <p className="text-[11px] text-slate-500">Perform direct CRUD operations on any section of the published database feeds</p>
                    </div>

                    <div className="flex items-center gap-3" id="owner-override-actions">
                      {/* Direct Article Creation Shortcut */}
                      <button
                        onClick={() => {
                          setEditingArticle({
                            title: '',
                            summary: '',
                            content: '',
                            category: 'Technology',
                            imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=60',
                            author: user.name,
                            readTime: '3 min read',
                            isPremium: false,
                            status: 'published'
                          });
                          setShowEditor(true);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[11px] px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/10 cursor-pointer uppercase tracking-wider flex items-center gap-2"
                        id="owner-create-article"
                      >
                        <Newspaper className="h-3.5 w-3.5" /> Publish New Content
                      </button>
                    </div>
                  </div>

                  {/* Search Filter and Override Table */}
                  <div className="space-y-4">
                    <div className="relative" id="owner-news-search">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Filter database sections or headlines to edit..."
                        value={articleSearch}
                        onChange={(e) => setArticleSearch(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-10 pr-4 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200 focus:border-indigo-500"
                        id="owner-news-search-input"
                      />
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-white/5">
                      <table className="w-full text-left text-xs text-slate-700 dark:text-gray-300">
                        <thead className="bg-slate-100/50 dark:bg-slate-950 font-mono text-[10px] text-slate-500 uppercase border-b dark:border-white/5">
                          <tr>
                            <th className="p-3">Category (Section)</th>
                            <th className="p-3">Article Headline</th>
                            <th className="p-3">Author</th>
                            <th className="p-3">Publish Date</th>
                            <th className="p-3 text-right">Actions Override</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                          {filteredArticles.slice(0, 10).map((art) => (
                            <tr key={art.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/30">
                              <td className="p-3 font-semibold text-slate-900 dark:text-slate-200">
                                {art.category}
                              </td>
                              <td className="p-3 max-w-sm truncate text-slate-900 dark:text-slate-100 font-serif">
                                {art.title}
                              </td>
                              <td className="p-3 font-mono text-[11px]">
                                {art.author}
                              </td>
                              <td className="p-3 font-mono text-slate-400 text-[10px]">
                                {new Date(art.publishedAt || Date.now()).toLocaleDateString()}
                              </td>
                              <td className="p-3 text-right space-x-1.5">
                                <button
                                  onClick={() => {
                                    setEditingArticle(art);
                                    setShowEditor(true);
                                  }}
                                  className="text-[10px] bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 hover:bg-slate-200 font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg transition-all cursor-pointer"
                                  id={`owner-edit-art-${art.id}`}
                                >
                                  Edit Content
                                </button>
                                <button
                                  onClick={() => handleDeleteArticle(art.id)}
                                  className="text-[10px] bg-rose-50 dark:bg-rose-950/25 text-rose-600 hover:bg-rose-100 font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg transition-all cursor-pointer"
                                  id={`owner-delete-art-${art.id}`}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>
            );
          })()}

        </div>
      )}

      {/* 5. ARTICLE CREATOR / EDITOR DRAWER (Full Page Modal) */}
      {showEditor && editingArticle && (
        <div className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 overflow-y-auto p-4 animate-fade-in" id="article-editor-overlay">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full h-[90vh] flex flex-col justify-between" id="article-editor-card">
            
            {/* Editor Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50" id="editor-header">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                {editingArticle.id ? 'Edit News Entry' : 'Draft News Entry'}
              </h3>
              <button 
                onClick={() => { setShowEditor(false); setEditingArticle(null); setFactCheckReport(null); }}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
                id="close-editor-btn"
              >
                ✕ Cancel Draft
              </button>
            </div>

            {/* Editor Body */}
            <form onSubmit={handleSaveArticle} className="flex-1 overflow-y-auto p-6 space-y-6" id="editor-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="form-upper-grid">
                
                {/* Title */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Headline</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter article headline..."
                    value={editingArticle.title || ''}
                    onChange={(e) => setEditingArticle(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-slate-200 focus:border-indigo-500"
                    id="editor-title-input"
                  />
                </div>

                {/* Category Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Category Category</label>
                  <select
                    value={editingArticle.category || 'Technology'}
                    onChange={(e) => setEditingArticle(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
                    id="editor-category-select"
                  >
                    {['Technology', 'AI', 'Politics', 'Business', 'Finance', 'Sports', 'Cricket', 'Entertainment', 'Movies', 'Science', 'Health', 'Education', 'World', 'India', 'Karnataka', 'Lifestyle', 'Environment', 'Startups', 'Opinion'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Cover photo */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Cover Image URL</label>
                  <input
                    type="text"
                    placeholder="Unsplash cover URL..."
                    value={editingArticle.image || ''}
                    onChange={(e) => setEditingArticle(prev => ({ ...prev, image: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
                    id="editor-image-input"
                  />
                </div>

                {/* Author Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Author Bylines</label>
                  <input
                    type="text"
                    value={editingArticle.author || ''}
                    onChange={(e) => setEditingArticle(prev => ({ ...prev, author: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
                    id="editor-author-input"
                  />
                </div>

                {/* Reading speed time */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Est. Reading Duration</label>
                  <input
                    type="text"
                    value={editingArticle.readTime || '4 min read'}
                    onChange={(e) => setEditingArticle(prev => ({ ...prev, readTime: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200"
                    id="editor-readtime-input"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-1.5 col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Summary (Short Deck)</label>
                <textarea
                  rows={2}
                  placeholder="Enter a brief, eye-catching summary of this article..."
                  value={editingArticle.summary || ''}
                  onChange={(e) => setEditingArticle(prev => ({ ...prev, summary: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-800 dark:text-slate-200 focus:border-indigo-500"
                  id="editor-summary-textarea"
                />
              </div>

              {/* Full News Content */}
              <div className="space-y-1.5 col-span-2 relative">
                <div className="flex items-center justify-between" id="content-label-row">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Main News Body (Markdown/Text)</label>
                  
                  {/* AI Fact Check action */}
                  <button
                    type="button"
                    disabled={isFactChecking || !editingArticle.content}
                    onClick={() => handleFactCheckDraft(editingArticle.content || '')}
                    className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 px-3 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                    id="fact-check-draft-trigger"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {isFactChecking ? 'Fact-Checking...' : 'AI Fact-Check Draft'}
                  </button>
                </div>
                <textarea
                  rows={10}
                  required
                  placeholder="Draft your full news content. Use double newlines to separate paragraphs..."
                  value={editingArticle.content || ''}
                  onChange={(e) => setEditingArticle(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-800 dark:text-slate-200 focus:border-indigo-500 font-sans"
                  id="editor-content-textarea"
                />
              </div>

              {/* Fact Check Report Panel display */}
              {factCheckReport && (
                <div className="bg-indigo-50/40 dark:bg-slate-950/60 border border-indigo-100 dark:border-indigo-900 p-4 rounded-2xl space-y-4" id="factcheck-report-box">
                  <div className="flex items-center justify-between border-b pb-2" id="report-hdr">
                    <span className="text-[10px] text-slate-400 font-mono">EDITORIAL INTEGRITY FACT-CHECK REPORT</span>
                    <span className={`text-[10px] font-bold uppercase font-mono px-2 py-0.5 rounded-full ${
                      factCheckReport.overallRating.toLowerCase().includes('verified') ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>Rating: {factCheckReport.overallRating}</span>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    <strong>Social Bias Analysis:</strong> {factCheckReport.biasAnalysis}
                  </p>

                  <div className="space-y-2.5" id="report-individual-checks">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Individual Claims Audited:</span>
                    {factCheckReport.factChecks.map((fc: any, i: number) => (
                      <div key={i} className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs flex gap-3" id={`claim-check-${i}`}>
                        <div className="shrink-0 pt-0.5">
                          {fc.riskLevel === 'High' ? (
                            <AlertTriangle className="h-4 w-4 text-rose-500 animate-pulse" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          )}
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-slate-800 dark:text-slate-200">"{fc.statement}"</p>
                          <p className="text-[11px] text-slate-500 leading-relaxed">{fc.assessment}</p>
                          <span className={`text-[9px] font-bold font-mono uppercase ${
                            fc.riskLevel === 'High' ? 'text-rose-600' : 'text-emerald-600'
                          }`}>Risk Factor: {fc.riskLevel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Publication States Checkboxes */}
              <div className="flex flex-wrap items-center gap-6" id="editor-checkboxes">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingArticle.isDraft || false}
                    onChange={(e) => setEditingArticle(prev => ({ ...prev, isDraft: e.target.checked }))}
                    className="rounded border-slate-200 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500"
                    id="draft-checkbox"
                  />
                  Save as Draft (Hide from frontpage)
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingArticle.isFeatured || false}
                    onChange={(e) => setEditingArticle(prev => ({ ...prev, isFeatured: e.target.checked }))}
                    className="rounded border-slate-200 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500"
                    id="featured-checkbox"
                  />
                  Feature this Story (Promote to Main Hero banner)
                </label>
              </div>

            </form>

            {/* Editor Footer Actions */}
            <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50" id="editor-actions">
              <span className="text-[10px] text-slate-400 font-mono">Status: Ready to file</span>
              <button
                type="button"
                onClick={handleSaveArticle}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-md transition-all uppercase tracking-wider cursor-pointer"
                id="submit-article-btn"
              >
                {editingArticle.id ? 'Save and Publish Changes' : 'Publish Article Entry'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
