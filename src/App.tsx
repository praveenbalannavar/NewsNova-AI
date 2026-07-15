/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Header from './components/Header';
import WidgetBar from './components/WidgetBar';
import MainFeed from './components/MainFeed';
import ReaderView from './components/ReaderView';
import Dashboard from './components/Dashboard';
import FloatingOwnerAI from './components/FloatingOwnerAI';
import DailyDigest from './components/DailyDigest';
import AuthModal from './components/AuthModal';
import AdvertiserPortal from './components/AdvertiserPortal';
import { Article, User } from './types';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // Core Platform Data states
  const [articles, setArticles] = useState<Article[]>([]);
  const [user, setUser] = useState<User | null>(null);

  // Layout View states
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showDashboard, setShowDashboard] = useState<boolean>(false);
  const [showAdvertiserPortal, setShowAdvertiserPortal] = useState<boolean>(false);

  // Dialog Overlay states
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showDailyDigest, setShowDailyDigest] = useState<boolean>(false);

  // Editorial Assistant draft passing state
  const [initialDraft, setInitialDraft] = useState<Partial<Article> | null>(null);

  // Sync / Fetch initial platform data
  const fetchArticles = async () => {
    try {
      const res = await fetch('/api/articles');
      if (res.ok) {
        const data = await res.json();
        setArticles(data.articles || []);
      }
    } catch (err) {
      console.error('Error fetching articles:', err);
    }
  };

  useEffect(() => {
    // Fetch articles
    fetchArticles();

    // Check if user has active session saved
    const savedUser = localStorage.getItem('newsnova_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Update root element classes for theme support
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Auth helper callbacks
  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('newsnova_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('newsnova_user');
    setShowDashboard(false);
    setShowAdvertiserPortal(false);
  };

  // Article selection helper
  const handleSelectArticle = async (id: string) => {
    setSelectedArticleId(id);
    setShowDashboard(false);
    
    // Increment view count on server asynchronously
    try {
      const res = await fetch(`/api/articles/${id}/view`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setArticles(prev => prev.map(a => a.id === id ? { ...a, views: data.views } : a));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Social updates: LIKE
  const handleLikeArticle = async (id: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await fetch(`/api/articles/${id}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok) {
        const data = await res.json();
        // Update articles list
        setArticles(prev => prev.map(a => a.id === id ? { ...a, likes: data.likes } : a));
        // Update user state liked list
        const updatedUser = { ...user, likedArticles: data.userLikedArticles };
        setUser(updatedUser);
        localStorage.setItem('newsnova_user', JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Social updates: SAVE BOOKMARK
  const handleBookmarkArticle = async (id: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await fetch(`/api/articles/${id}/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok) {
        const data = await res.json();
        const updatedUser = { ...user, savedArticles: data.userSavedArticles };
        setUser(updatedUser);
        localStorage.setItem('newsnova_user', JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleShareArticle = (title: string, id: string) => {
    const shareUrl = `${window.location.origin}/articles/${id}`;
    navigator.clipboard.writeText(shareUrl);
  };

  // Insert generated draft from Float AI Copilot
  const handleInsertDraft = (draft: Partial<Article>) => {
    setInitialDraft(draft);
    setShowDashboard(true);
    setSelectedArticleId(null);
  };

  // Filters search / category
  const filteredArticles = articles.filter(art => {
    // Category filter
    const matchesCategory = activeCategory === 'All' || art.category === activeCategory;
    // Search query filter
    const matchesSearch = searchQuery.trim() === '' || 
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Hide drafts from general visitors (only show published ones)
    const isPublic = !art.isDraft;

    return matchesCategory && matchesSearch && isPublic;
  });

  const selectedArticle = articles.find(a => a.id === selectedArticleId);
  const relatedArticles = selectedArticle 
    ? articles.filter(a => a.category === selectedArticle.category && a.id !== selectedArticle.id).slice(0, 3) 
    : [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0A0A0A] text-slate-800 dark:text-gray-200 transition-colors duration-300 font-sans flex flex-col justify-between" id="applet-viewport">
      
      {/* 1. Header and ticker elements */}
      <div className="shrink-0" id="header-stack">
        <WidgetBar onOpenDailyDigest={() => setShowDailyDigest(true)} />
        <Header 
          user={user}
          onOpenAuth={() => setShowAuthModal(true)}
          onLogout={handleLogout}
          darkMode={theme === 'dark'}
          onToggleDarkMode={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
          activeCategory={activeCategory}
          onSelectCategory={(cat) => { 
            setActiveCategory(cat); 
            setSelectedArticleId(null); 
            setShowDashboard(false); 
            setShowAdvertiserPortal(false);
          }}
          onSearch={(query) => {
            setSearchQuery(query);
            setShowAdvertiserPortal(false);
          }}
          onViewMyFeed={() => { setActiveCategory('All'); setSelectedArticleId(null); setShowDashboard(false); setShowAdvertiserPortal(false); }}
          onViewSaved={() => { setActiveCategory('All'); setSelectedArticleId(null); setShowDashboard(false); setShowAdvertiserPortal(false); }}
          onViewDashboard={() => { setShowDashboard(true); setSelectedArticleId(null); setShowAdvertiserPortal(false); }}
          onViewAdvertiserPortal={() => { setShowAdvertiserPortal(true); setShowDashboard(false); setSelectedArticleId(null); }}
          onSelectArticle={(id) => { handleSelectArticle(id); setShowAdvertiserPortal(false); }}
        />
      </div>

      {/* 2. Main View Grid Router */}
      <div className="flex-1 shrink-0" id="main-view-router">
        {showAdvertiserPortal ? (
          <AdvertiserPortal 
            user={user}
            onClose={() => setShowAdvertiserPortal(false)}
          />
        ) : showDashboard ? (
          <Dashboard 
            user={user}
            onBack={() => setShowDashboard(false)}
            allArticles={articles}
            onRefreshArticles={fetchArticles}
            initialDraft={initialDraft}
            onClearInitialDraft={() => setInitialDraft(null)}
          />
        ) : selectedArticle ? (
          <ReaderView 
            article={selectedArticle}
            user={user}
            onBack={() => setSelectedArticleId(null)}
            onLike={handleLikeArticle}
            onBookmark={handleBookmarkArticle}
            onSelectArticle={handleSelectArticle}
            relatedArticles={relatedArticles}
          />
        ) : (
          <MainFeed 
            articles={filteredArticles}
            user={user}
            onSelectArticle={handleSelectArticle}
            onLikeArticle={handleLikeArticle}
            onBookmarkArticle={handleBookmarkArticle}
            onShareArticle={handleShareArticle}
            activeCategory={activeCategory}
          />
        )}
      </div>

      {/* 3. Footer design card */}
      <footer className="bg-white dark:bg-[#0F0F10] border-t border-slate-200 dark:border-white/10 py-10 mt-20 shrink-0" id="platform-footer">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-12 gap-8 text-center md:text-left">
          
          <div className="md:col-span-5 space-y-4" id="footer-branding">
            <h3 className="text-sm font-black uppercase tracking-widest font-mono text-emerald-600 dark:text-emerald-500">NewsNova AI</h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed max-w-sm">
              An independent, premium news aggregator utilizing advanced multimodal AI models. Built to deliver precise briefings, live translations, and sound analyses without compromises.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3 text-xs" id="footer-categories">
            <span className="font-bold text-slate-400 dark:text-gray-500 uppercase font-mono tracking-wider">Top Channels</span>
            <div className="flex flex-col gap-2">
              <button onClick={() => { setActiveCategory('Technology'); setSelectedArticleId(null); setShowDashboard(false); }} className="hover:text-emerald-500 text-slate-500 dark:text-gray-400 text-left cursor-pointer transition-colors">Technology & AI</button>
              <button onClick={() => { setActiveCategory('Politics'); setSelectedArticleId(null); setShowDashboard(false); }} className="hover:text-emerald-500 text-slate-500 dark:text-gray-400 text-left cursor-pointer transition-colors">Politics & Governance</button>
              <button onClick={() => { setActiveCategory('Business'); setSelectedArticleId(null); setShowDashboard(false); }} className="hover:text-emerald-500 text-slate-500 dark:text-gray-400 text-left cursor-pointer transition-colors">Startups & Business</button>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 text-xs" id="footer-info">
            <span className="font-bold text-slate-400 dark:text-gray-500 uppercase font-mono tracking-wider">Platform Integrity</span>
            <p className="text-slate-500 dark:text-gray-400 leading-relaxed">
              Every story filed is cross-referenced by our AI Fact Checker to prevent errors and ensure high journalistic standards.
            </p>
            <span className="text-[10px] text-slate-400 font-mono block">© {new Date().getFullYear()} NewsNova AI Inc. All rights reserved.</span>
          </div>

        </div>
      </footer>

      {/* 4. MODALS & OVERLAY COMPONENTS */}
      {showAuthModal && (
        <AuthModal 
          onClose={() => setShowAuthModal(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {showDailyDigest && (
        <DailyDigest 
          onClose={() => setShowDailyDigest(false)}
        />
      )}

      {/* 5. SECURE FLOATING OWNER/ADMIN AI CO-PILOT */}
      <FloatingOwnerAI 
        user={user}
        onInsertArticleDraft={handleInsertDraft}
      />

    </div>
  );
}
