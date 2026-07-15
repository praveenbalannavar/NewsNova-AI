/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, MouseEvent } from 'react';
import { Heart, Bookmark, Share2, Eye, Calendar, User, Clock, ChevronRight, Check, Sparkles } from 'lucide-react';
import { Article, User as UserType } from '../types';

interface MainFeedProps {
  articles: Article[];
  user: UserType | null;
  onSelectArticle: (id: string) => void;
  onLikeArticle: (id: string) => void;
  onBookmarkArticle: (id: string) => void;
  onShareArticle: (title: string, id: string) => void;
  activeCategory: string;
}

export default function MainFeed({
  articles,
  user,
  onSelectArticle,
  onLikeArticle,
  onBookmarkArticle,
  onShareArticle,
  activeCategory
}: MainFeedProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (articles.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center" id="empty-feed">
        <div className="inline-flex bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 mb-4 shadow-xs" id="empty-feed-container">
          <Sparkles className="h-10 w-10 text-indigo-500 animate-pulse" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No Articles Found</h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto text-sm leading-relaxed">
          We couldn't find any articles matching your selection. Try selecting a different topic category or refining your search parameters.
        </p>
      </div>
    );
  }

  // Curate Featured Hero vs Grid articles
  const featuredArticle = articles.find(a => a.isFeatured) || articles[0];
  const gridArticles = articles.filter(a => a.id !== featuredArticle.id);

  const handleShareClick = (e: MouseEvent, title: string, id: string) => {
    e.stopPropagation();
    onShareArticle(title, id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleLikeClick = (e: MouseEvent, id: string) => {
    e.stopPropagation();
    onLikeArticle(id);
  };

  const handleBookmarkClick = (e: MouseEvent, id: string) => {
    e.stopPropagation();
    onBookmarkArticle(id);
  };

  const isArticleLiked = (id: string) => {
    return user?.likedArticles.includes(id) || false;
  };

  const isArticleBookmarked = (id: string) => {
    return user?.savedArticles.includes(id) || false;
  };

  const formatDate = (isoStr: string) => {
    const d = new Date(isoStr);
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10 space-y-12" id="main-editorial-feed">
      
      {/* Editorial Category Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4" id="feed-header-section">
        <div className="flex items-center gap-2">
          <span className="h-6 w-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
          <h2 className="text-2xl font-sans font-black tracking-tight text-slate-900 dark:text-white uppercase">
            {activeCategory === 'All' ? 'World Frontpage' : activeCategory}
          </h2>
        </div>
        <span className="text-xs font-mono font-bold text-slate-400 dark:text-gray-500 bg-slate-50 dark:bg-[#0F0F10] px-3 py-1 rounded border border-slate-100 dark:border-white/5">
          Showing {articles.length} curated {articles.length === 1 ? 'story' : 'stories'}
        </span>
      </div>

      {/* 1. FRONT-PAGE HERO FEATURE (Only for All view or general category feeds) */}
      {featuredArticle && activeCategory === 'All' && (
        <section 
          onClick={() => onSelectArticle(featuredArticle.id)}
          className="group grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-[#0F0F10] border border-slate-200/80 dark:border-white/10 rounded-3xl overflow-hidden shadow-xs hover:shadow-xl dark:hover:shadow-emerald-500/5 transition-all cursor-pointer relative"
          id="hero-feature-article"
        >
          {/* Hero Banner Image */}
          <div className="lg:col-span-7 h-64 sm:h-96 lg:h-full relative overflow-hidden" id="hero-image-wrapper">
            <img 
              referrerPolicy="no-referrer"
              src={featuredArticle.image} 
              alt={featuredArticle.title} 
              className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/40 via-transparent to-transparent"></div>
            <span className="absolute top-4 left-4 bg-emerald-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-md tracking-wider font-mono">
              ★ FEATURED STORY
            </span>
          </div>

          {/* Hero Content Block */}
          <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between" id="hero-content-wrapper">
            <div className="space-y-4">
              <span className="inline-block bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-3 py-1 rounded-lg uppercase tracking-wider font-sans">
                {featuredArticle.category}
              </span>
              <h1 className="text-xl md:text-2xl xl:text-3xl font-serif font-light text-slate-900 dark:text-white leading-tight tracking-tight group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">
                {featuredArticle.title}
              </h1>
              <p className="text-slate-500 dark:text-gray-400 text-sm md:text-base leading-relaxed font-sans font-light">
                {featuredArticle.summary}
              </p>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-white/10 flex items-center justify-between" id="hero-metadata-dock">
              {/* Author Info */}
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-emerald-500 text-black flex items-center justify-center font-bold text-sm rounded-xl">
                  {featuredArticle.author.charAt(0)}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-800 dark:text-gray-200">{featuredArticle.author}</span>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                    <Calendar className="h-3 w-3" /> {formatDate(featuredArticle.publishedAt)}
                    <span>•</span>
                    <Clock className="h-3 w-3" /> {featuredArticle.readTime}
                  </div>
                </div>
              </div>

              {/* Interaction Action Panel */}
              <div className="flex items-center gap-1.5" id="hero-action-panel">
                <button 
                  onClick={(e) => handleLikeClick(e, featuredArticle.id)}
                  className={`p-2 rounded-xl transition-all ${
                    isArticleLiked(featuredArticle.id) 
                      ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400' 
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400'
                  }`}
                  id={`hero-like-${featuredArticle.id}`}
                >
                  <Heart className={`h-4.5 w-4.5 ${isArticleLiked(featuredArticle.id) ? 'fill-current' : ''}`} />
                </button>
                <button 
                  onClick={(e) => handleBookmarkClick(e, featuredArticle.id)}
                  className={`p-2 rounded-xl transition-all ${
                    isArticleBookmarked(featuredArticle.id) 
                      ? 'bg-amber-500/10 text-amber-500' 
                      : 'hover:bg-slate-50 dark:hover:bg-[#151517] text-slate-400'
                  }`}
                  id={`hero-bookmark-${featuredArticle.id}`}
                >
                  <Bookmark className={`h-4.5 w-4.5 ${isArticleBookmarked(featuredArticle.id) ? 'fill-current' : ''}`} />
                </button>
                <button 
                  onClick={(e) => handleShareClick(e, featuredArticle.title, featuredArticle.id)}
                  className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#151517] text-slate-400 transition-all relative"
                  id={`hero-share-${featuredArticle.id}`}
                >
                  {copiedId === featuredArticle.id ? <Check className="h-4.5 w-4.5 text-emerald-500 animate-scale-up" /> : <Share2 className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. RECENT NEWS GRID */}
      <section className="space-y-6" id="news-grid-section">
        {activeCategory !== 'All' && <h3 className="text-lg font-black tracking-tight text-emerald-600 dark:text-emerald-400 uppercase font-mono">Latest Reporting</h3>}
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8" id="article-cards-grid">
          {/* If Category is NOT All, render full list including what was designated as hero, to prevent losing category articles */}
          {(activeCategory === 'All' ? gridArticles : articles).map((article) => (
            <article 
              key={article.id}
              onClick={() => onSelectArticle(article.id)}
              className="group bg-white dark:bg-[#0F0F10] border border-slate-200/60 dark:border-white/10 rounded-2xl overflow-hidden hover:shadow-lg dark:hover:shadow-emerald-500/5 transition-all duration-300 flex flex-col justify-between cursor-pointer"
              id={`article-card-${article.id}`}
            >
              <div className="flex flex-col">
                {/* Image Aspect Box */}
                <div className="h-52 w-full overflow-hidden relative bg-slate-100 dark:bg-slate-800" id={`article-image-${article.id}`}>
                  <img 
                    referrerPolicy="no-referrer"
                    src={article.image} 
                    alt={article.title} 
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                  <span className="absolute top-3 left-3 bg-white/90 dark:bg-[#0F0F10]/90 text-slate-900 dark:text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-md shadow-xs tracking-wider">
                    {article.category}
                  </span>
                </div>

                {/* Content Box */}
                <div className="p-5 space-y-3" id={`article-content-${article.id}`}>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                    <span>{formatDate(article.publishedAt)}</span>
                    <span>•</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="text-base font-serif font-light text-slate-800 dark:text-slate-100 leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-slate-500 dark:text-gray-400 text-xs leading-relaxed line-clamp-3 font-light">
                    {article.summary}
                  </p>
                </div>
              </div>

              {/* Bottom Dock */}
              <div className="p-5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between" id={`article-dock-${article.id}`}>
                <span className="text-[11px] font-bold text-slate-400 dark:text-gray-500">By {article.author}</span>
                
                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0" id={`article-actions-${article.id}`}>
                  <button 
                    onClick={(e) => handleLikeClick(e, article.id)}
                    className={`p-1.5 rounded-lg transition-all ${
                      isArticleLiked(article.id) 
                        ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400' 
                        : 'hover:bg-slate-50 dark:hover:bg-[#151517] text-slate-400'
                    }`}
                    id={`like-${article.id}`}
                  >
                    <Heart className={`h-4 w-4 ${isArticleLiked(article.id) ? 'fill-current' : ''}`} />
                  </button>
                  <button 
                    onClick={(e) => handleBookmarkClick(e, article.id)}
                    className={`p-1.5 rounded-lg transition-all ${
                      isArticleBookmarked(article.id) 
                        ? 'bg-amber-500/10 text-amber-500' 
                        : 'hover:bg-slate-50 dark:hover:bg-[#151517] text-slate-400'
                    }`}
                    id={`bookmark-${article.id}`}
                  >
                    <Bookmark className={`h-4 w-4 ${isArticleBookmarked(article.id) ? 'fill-current' : ''}`} />
                  </button>
                  <button 
                    onClick={(e) => handleShareClick(e, article.title, article.id)}
                    className="p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-[#151517] text-slate-400 transition-all relative"
                    id={`share-${article.id}`}
                  >
                    {copiedId === article.id ? <Check className="h-4 w-4 text-emerald-500 animate-scale-up" /> : <Share2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

    </div>
  );
}
