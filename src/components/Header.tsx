/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Search, Sun, Moon, Bell, User, BookMarked, Settings, LogOut, Flame, Heart, Sparkles, LogIn, ChevronLeft, ChevronRight, CheckCircle2, Megaphone } from 'lucide-react';
import { User as UserType, AppNotification } from '../types';

interface HeaderProps {
  user: UserType | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  onSearch: (query: string) => void;
  onViewMyFeed: () => void;
  onViewSaved: () => void;
  onViewDashboard: () => void;
  onViewAdvertiserPortal: () => void;
  onSelectArticle: (id: string) => void;
}

export default function Header({
  user,
  onOpenAuth,
  onLogout,
  darkMode,
  onToggleDarkMode,
  activeCategory,
  onSelectCategory,
  onSearch,
  onViewMyFeed,
  onViewSaved,
  onViewDashboard,
  onViewAdvertiserPortal,
  onSelectArticle
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [aiTrending, setAiTrending] = useState<{ topic: string; reason: string }[]>([]);

  const categories = [
    'All', 'AI', 'Technology', 'Politics', 'Business', 'Finance', 'Sports', 'Cricket',
    'Entertainment', 'Movies', 'Science', 'Health', 'Education', 'World', 'India',
    'Karnataka', 'Lifestyle', 'Environment', 'Startups', 'Opinion'
  ];

  useEffect(() => {
    // Fetch notifications
    const fetchNotifications = async () => {
      try {
        const res = await fetch('/api/notifications');
        if (res.ok) {
          const data = await res.json();
          setNotifications(data.notifications || []);
        }
      } catch (err) {
        console.error('Error loading notifications:', err);
      }
    };
    fetchNotifications();

    // Fetch AI trending keywords
    const fetchTrending = async () => {
      try {
        const res = await fetch('/api/ai/trending-topics');
        if (res.ok) {
          const data = await res.json();
          setAiTrending(data.trending || []);
        }
      } catch (err) {
        console.error('Error loading trending topics:', err);
      }
    };
    fetchTrending();
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() !== '') {
      onSearch(searchQuery);
    }
  };

  const handleMarkNotifRead = async () => {
    try {
      await fetch('/api/notifications/read', { method: 'POST' });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0F0F10]/90 backdrop-blur-md transition-colors" id="main-header">
      
      {/* Upper Logo & Global Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4" id="header-upper-bar">
        
        {/* Logo & Slogan */}
        <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => onSelectCategory('All')} id="header-brand-logo">
          <div className="bg-emerald-500 text-black p-2.5 rounded-xl shadow-md shadow-emerald-500/10 flex items-center justify-center transition-all hover:rotate-6">
            <Sparkles className="h-5.5 w-5.5 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl md:text-2xl font-sans font-black tracking-tight text-slate-900 dark:text-white bg-linear-to-r from-slate-950 via-slate-800 to-emerald-500 dark:from-white dark:via-gray-200 dark:to-emerald-400 bg-clip-text text-transparent uppercase">
              NewsNova<span className="text-emerald-500 dark:text-emerald-400 font-extrabold text-[15px] align-super tracking-wide ml-0.5 font-mono">AI</span>
            </span>
            <span className="text-[10px] md:text-xs font-medium font-sans text-slate-500 dark:text-gray-400 tracking-widest uppercase">
              Smart News. Powered by AI.
            </span>
          </div>
        </div>

        {/* Dynamic AI Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center flex-1 max-w-lg relative" id="header-search-form">
          <input
            type="text"
            placeholder="Ask AI Search... (e.g., 'Latest AI news' or 'Karnataka politics')"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 dark:bg-[#0A0A0A] border border-transparent focus:border-emerald-500 dark:focus:border-emerald-500 rounded-full focus:outline-hidden text-slate-800 dark:text-gray-100 transition-all font-sans placeholder-slate-400 dark:placeholder-gray-500 shadow-inner"
            id="search-input-field"
          />
          <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400 dark:text-gray-500" />
          <button
            type="submit"
            className="absolute right-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold px-3 py-1 rounded-full transition-all flex items-center gap-1 shadow-sm"
            id="search-button-trigger"
          >
            <Sparkles className="h-3 w-3" /> AI
          </button>
        </form>

        {/* Global Action Handlers */}
        <div className="flex items-center gap-3" id="header-actions">
          
          {/* Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-[#0A0A0A] transition-all"
            title="Toggle theme"
            id="theme-toggle-btn"
          >
            {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-emerald-500" />}
          </button>

          {/* Notifications Trigger */}
          <div className="relative" id="notifications-dropdown-root">
            <button
              onClick={() => {
                setShowNotifMenu(!showNotifMenu);
                setShowUserMenu(false);
                handleMarkNotifRead();
              }}
              className="p-2 rounded-xl text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-[#0A0A0A] transition-all relative"
              id="notif-bell-btn"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-emerald-500 text-black rounded-full text-[10px] flex items-center justify-center font-bold font-mono animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification drop menu */}
            {showNotifMenu && (
              <div className="absolute right-0 mt-2.5 w-80 bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl py-3 text-slate-800 dark:text-gray-100 z-50 animate-fade-in" id="notifications-menu">
                <div className="px-4 pb-2.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between" id="notif-menu-header">
                  <span className="font-bold text-sm tracking-tight">System Alerts</span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> All caught up
                  </span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-50 dark:divide-white/5" id="notif-list">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">No recent notifications.</div>
                  ) : (
                    notifications.map((notif) => (
                      <div key={notif.id} className={`p-3 text-xs transition-colors hover:bg-slate-50 dark:hover:bg-[#151517] ${!notif.isRead ? 'bg-emerald-50/5 dark:bg-emerald-500/5' : ''}`} id={`notif-item-${notif.id}`}>
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white mb-0.5">
                          {notif.type === 'breaking' && <span className="bg-emerald-500 text-black text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono shrink-0">BREAKING</span>}
                          <span>{notif.title}</span>
                        </div>
                        <p className="text-slate-500 dark:text-gray-400 font-sans leading-relaxed">{notif.content}</p>
                        <span className="text-[9px] text-slate-400 font-mono mt-1 block">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Auth Profile Trigger */}
          {user ? (
            <div className="relative" id="user-menu-root">
              <button
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowNotifMenu(false);
                }}
                className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-[#0A0A0A] transition-all shrink-0 cursor-pointer"
                id="header-user-avatar"
              >
                <img src={user.avatar} alt={user.name} className="h-7 w-7 rounded-lg object-cover bg-slate-100" />
                <span className="text-xs font-semibold hidden md:inline max-w-28 truncate text-slate-700 dark:text-gray-300">
                  {user.name}
                </span>
              </button>

              {/* User Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2.5 w-56 bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl py-2 z-50 animate-fade-in text-slate-800 dark:text-gray-100" id="user-dropdown-menu">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-white/10" id="user-dropdown-profile">
                    <span className="text-xs text-slate-400 block uppercase tracking-wider font-bold">Logged in as</span>
                    <span className="font-bold text-sm text-slate-900 dark:text-white block truncate">{user.name}</span>
                    <span className="bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20 text-[10px] px-2 py-0.5 rounded font-mono font-bold mt-1 inline-block uppercase">
                      {user.role}
                    </span>
                  </div>
                  <div className="p-1.5 flex flex-col gap-0.5" id="user-dropdown-options">
                    <button
                      onClick={() => { onViewMyFeed(); setShowUserMenu(false); }}
                      className="flex items-center gap-2 text-xs text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#151517] text-slate-700 dark:text-gray-300 transition-all cursor-pointer"
                      id="view-my-feed-option"
                    >
                      <Sparkles className="h-4 w-4 text-emerald-500" /> Personalized Feed
                    </button>
                    <button
                      onClick={() => { onViewSaved(); setShowUserMenu(false); }}
                      className="flex items-center gap-2 text-xs text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#151517] text-slate-700 dark:text-gray-300 transition-all cursor-pointer"
                      id="view-saved-option"
                    >
                      <BookMarked className="h-4 w-4 text-rose-500" /> Saved Articles
                    </button>

                    {/* Admin/Owner link */}
                    {['Owner', 'Admin', 'Editor', 'Journalist'].includes(user.role) && (
                      <button
                        onClick={() => { onViewDashboard(); setShowUserMenu(false); }}
                        className="flex items-center gap-2 text-xs text-left px-3 py-2 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold transition-all border border-emerald-500/10 dark:border-emerald-500/20 cursor-pointer"
                        id="view-admin-dashboard-option"
                      >
                        <Settings className="h-4 w-4" /> Editorial Dashboard
                      </button>
                    )}

                    {/* Advertiser Portal link (available to all registered users) */}
                    <button
                      onClick={() => { onViewAdvertiserPortal(); setShowUserMenu(false); }}
                      className="flex items-center gap-2 text-xs text-left px-3 py-2 rounded-xl bg-indigo-500/5 hover:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold transition-all border border-indigo-500/10 dark:border-indigo-500/20 cursor-pointer"
                      id="view-advertiser-portal-option"
                    >
                      <Megaphone className="h-4 w-4" /> Sponsor/Ad Portal
                    </button>

                    <hr className="border-slate-100 dark:border-white/10 my-1" />
                    <button
                      onClick={() => { onLogout(); setShowUserMenu(false); }}
                      className="flex items-center gap-2 text-xs text-left px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                      id="logout-option"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl shadow-md transition-all shrink-0 font-semibold uppercase tracking-wider shadow-emerald-600/10 cursor-pointer"
              id="header-login-btn"
            >
              <LogIn className="h-4 w-4" /> Sign In
            </button>
          )}

        </div>
      </div>

      {/* AI Trending Topics Bar (Compact) */}
      {aiTrending.length > 0 && (
        <div className="bg-linear-to-r from-emerald-500/5 to-transparent dark:from-[#0F0F10] dark:to-[#0A0A0A] py-1.5 border-t border-b border-slate-100 dark:border-white/10 px-4 text-[11px] transition-colors overflow-hidden" id="trending-topics-bar">
          <div className="max-w-7xl mx-auto flex items-center gap-2" id="trending-topics-container">
            <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-1 shrink-0 font-mono">
              <Flame className="h-3.5 w-3.5 text-emerald-500" /> AI TRENDING:
            </span>
            <div className="flex items-center gap-4 overflow-x-auto scrollbar-none py-0.5" id="trending-topics-list">
              {aiTrending.map((trend, i) => (
                <div key={i} className="flex items-center gap-1.5 shrink-0 bg-white/70 dark:bg-[#0F0F10] border border-slate-200/50 dark:border-white/5 px-2 py-0.5 rounded-md cursor-pointer hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" title={trend.reason} onClick={() => onSearch(trend.topic)} id={`trending-${i}`}>
                  <span className="font-semibold text-slate-800 dark:text-gray-200">#{trend.topic}</span>
                  <span className="text-slate-400 dark:text-gray-500 scale-90 hidden lg:inline">{trend.reason}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Categories Sub-Navbar */}
      <div className="relative border-t border-slate-100 dark:border-white/10" id="categories-navbar">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between relative overflow-hidden" id="categories-scroll-wrapper">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none w-full py-2.5" id="categories-list">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 font-sans cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/15'
                    : 'bg-slate-100/60 dark:bg-[#0F0F10] text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-[#151517] hover:text-slate-900 dark:hover:text-white'
                }`}
                id={`category-${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

    </header>
  );
}
