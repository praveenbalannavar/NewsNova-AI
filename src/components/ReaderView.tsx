/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent } from 'react';
import { 
  Heart, Bookmark, Share2, Play, Pause, RotateCcw, Volume2, 
  Sparkles, Globe, MessageSquare, Send, ArrowLeft, ArrowRight,
  ZoomIn, ZoomOut, Check, ChevronDown, ListPlus, ShieldCheck, AlertCircle,
  TrendingUp, BarChart3, Eye, MousePointerClick, Megaphone, VolumeX, ExternalLink
} from 'lucide-react';
import { Article, Comment, User as UserType } from '../types';

interface ReaderViewProps {
  article: Article;
  user: UserType | null;
  onBack: () => void;
  onLike: (id: string) => void;
  onBookmark: (id: string) => void;
  onSelectArticle: (id: string) => void;
  relatedArticles: Article[];
}

export default function ReaderView({
  article,
  user,
  onBack,
  onLike,
  onBookmark,
  onSelectArticle,
  relatedArticles
}: ReaderViewProps) {
  // Reading preference states
  const [fontSize, setFontSize] = useState<number>(16); // px size
  const [copied, setCopied] = useState<boolean>(false);

  // Advertising state
  const [activeAd, setActiveAd] = useState<any | null>(null);
  const [adDismissed, setAdDismissed] = useState<boolean>(false);
  const [adSecondsLeft, setAdSecondsLeft] = useState<number>(5);
  const [canCancelAd, setCanCancelAd] = useState<boolean>(false);

  // J&P AI news Room analysis states
  const [jpAnalysis, setJpAnalysis] = useState<{
    bullets: string[];
    chartTitle: string;
    chartUnit: string;
    chartData: { label: string; value: number }[];
  } | null>(null);
  const [isJpLoading, setIsJpLoading] = useState<boolean>(false);
  const [jpError, setJpError] = useState<string>('');

  // AI Summary states
  const [summary, setSummary] = useState<string>('');
  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);

  // AI Translation states
  const [translatedText, setTranslatedText] = useState<{ title: string; summary: string; content: string } | null>(null);
  const [targetLang, setTargetLang] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  // AI Chat ("Ask AI") states
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);
  const [showChatDrawer, setShowChatDrawer] = useState<boolean>(false);

  // Comments states
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentInput, setCommentInput] = useState<string>('');
  const [isPostingComment, setIsPostingComment] = useState<boolean>(false);

  // TTS / Audio Reader states
  const [audioSpeed, setAudioSpeed] = useState<number>(1);
  const [audioVoice, setAudioVoice] = useState<string>('default');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [playbackProgress, setPlaybackProgress] = useState<number>(0);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Setup Table of Contents (TOC) based on double newlines and header splits
  const [toc, setToc] = useState<{ id: string; text: string }[]>([]);

  useEffect(() => {
    // Scroll to top on load
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Parse simulated sections for Table of Contents
    const lines = (translatedText?.content || article.content).split('\n');
    const sections: { id: string; text: string }[] = [];
    let secCount = 1;
    
    lines.forEach(line => {
      if (line.trim().startsWith('-') || line.trim().startsWith('*') || (line.trim().length > 3 && line.trim().length < 60 && line.includes(':'))) {
        const cleanText = line.replace(/[-*:]/g, '').trim();
        if (cleanText.length > 5) {
          sections.push({
            id: `sec-${secCount++}`,
            text: cleanText
          });
        }
      }
    });

    if (sections.length === 0) {
      // Default paragraphs as sections
      const paras = (translatedText?.content || article.content).split('\n\n').filter(p => p.trim().length > 10);
      paras.forEach((p, idx) => {
        if (idx < 4) {
          sections.push({
            id: `sec-${idx + 1}`,
            text: p.slice(0, 35).trim() + '...'
          });
        }
      });
    }
    setToc(sections);

    // Fetch article comments
    const fetchComments = async () => {
      try {
        const res = await fetch(`/api/articles/${article.id}/comments`);
        if (res.ok) {
          const data = await res.json();
          setComments(data.comments || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchComments();

    // Reset translated and summary states on article change
    setTranslatedText(null);
    setTargetLang('');
    setSummary('');

    // Load voices for speech synthesis
    const loadVoices = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        setAvailableVoices(window.speechSynthesis.getVoices());
      }
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Cleanup voice synthesis on unmount
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [article.id]);

  // Fetch active ad for this article
  useEffect(() => {
    const fetchAd = async () => {
      try {
        const res = await fetch('/api/ads');
        if (res.ok) {
          const data = await res.json();
          const activeAds = (data.advertisements || []).filter((a: any) => a.status === 'active');
          if (activeAds.length > 0) {
            // Find ad matching category, or fall back to first active ad
            const matchedAd = activeAds.find((a: any) => a.targetCategory === article.category) || activeAds[0];
            setActiveAd(matchedAd);
            setAdDismissed(false);
            setAdSecondsLeft(matchedAd.duration || 5);
            setCanCancelAd(false);
            
            // Record Ad Impression on database
            fetch(`/api/ads/${matchedAd.id}/impression`, { method: 'POST' }).catch(err => console.error(err));
          } else {
            setActiveAd(null);
            setAdDismissed(true);
          }
        }
      } catch (err) {
        console.error('Error fetching ads:', err);
      }
    };
    fetchAd();
  }, [article.id, article.category]);

  // Ad Interstitial countdown timer
  useEffect(() => {
    if (!activeAd || adDismissed) return;
    if (adSecondsLeft <= 0) {
      setCanCancelAd(true);
      return;
    }
    const timer = setTimeout(() => {
      setAdSecondsLeft(prev => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [adSecondsLeft, activeAd, adDismissed]);

  const handleAdClick = () => {
    if (!activeAd) return;
    fetch(`/api/ads/${activeAd.id}/click`, { method: 'POST' }).catch(err => console.error(err));
    window.open(activeAd.linkUrl, '_blank', 'referrerPolicy=no-referrer');
  };

  // Fetch J&P AI news Analysis
  useEffect(() => {
    const fetchJpAnalysis = async () => {
      setIsJpLoading(true);
      setJpError('');
      try {
        const res = await fetch('/api/ai/jp-analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ articleId: article.id })
        });
        if (res.ok) {
          const data = await res.json();
          setJpAnalysis(data.analysis);
        } else {
          setJpError('Failed to load deep J&P AI analysis');
        }
      } catch (err) {
        console.error(err);
        setJpError('Network error loading J&P AI analysis');
      } finally {
        setIsJpLoading(false);
      }
    };
    fetchJpAnalysis();
  }, [article.id]);

  // TTS Actions
  const handlePlayVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Text-to-speech voice synthesis is not fully supported in this browser.');
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any pending speech

    const textToRead = `Headline: ${translatedText?.title || article.title}. Summary: ${translatedText?.summary || article.summary}. Article body: ${translatedText?.content || article.content}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    
    // Configure voice speed
    utterance.rate = audioSpeed;

    // Pick speech-synthesis voice
    if (audioVoice !== 'default') {
      const selected = availableVoices.find(v => v.name === audioVoice);
      if (selected) utterance.voice = selected;
    }

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setPlaybackProgress(100);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePauseVoice = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      setIsPaused(true);
    }
  };

  const handleStopVoice = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      setPlaybackProgress(0);
    }
  };

  // AI Core Feature APIs
  const handleGenerateSummary = async () => {
    setIsSummarizing(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: article.id })
      });
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to generate AI summary.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleTranslate = async (lang: string) => {
    if (lang === 'English') {
      setTranslatedText(null);
      setTargetLang('');
      return;
    }
    setTargetLang(lang);
    setIsTranslating(true);
    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: article.id, targetLanguage: lang })
      });
      if (res.ok) {
        const data = await res.json();
        setTranslatedText(data.translation);
      } else {
        const err = await res.json();
        alert(err.error || 'Translation failed.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSendChat = async (presetText?: string) => {
    const textToSend = presetText || chatInput;
    if (!textToSend || textToSend.trim() === '') return;

    const userMsg = { role: 'user' as const, content: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsSendingMessage(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId: article.id,
          messages: messages,
          userMessage: textToSend
        })
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        const err = await res.json();
        setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.error || 'AI Chat failed to reply.'}` }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Add Comment
  const handlePostComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please login/signup to comment on articles.');
      return;
    }
    if (commentInput.trim() === '') return;
    setIsPostingComment(true);
    try {
      const res = await fetch(`/api/articles/${article.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentInput, userId: user.id })
      });
      if (res.ok) {
        const data = await res.json();
        setComments(prev => [data.comment, ...prev]);
        setCommentInput('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.origin + `/articles/${article.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const formatDate = (isoStr: string) => {
    const d = new Date(isoStr);
    return d.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 relative" id="reader-view-layout">
      
      {/* 1. LEFT SIDEBAR / FLOAT DOCK (Desktop: Font-adjustment & metadata controllers) */}
      <div className="lg:col-span-1 hidden lg:flex flex-col items-center gap-5 sticky top-28 self-start" id="reader-left-toolset">
        <button onClick={onBack} className="p-3 bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-2xl hover:border-emerald-500 hover:text-emerald-500 dark:hover:text-emerald-400 transition-all shadow-xs cursor-pointer" title="Back to Feed" id="reader-back-btn">
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-2xl p-2.5 flex flex-col items-center gap-3.5 shadow-xs" id="reader-size-controllers">
          <button onClick={() => setFontSize(prev => Math.min(prev + 2, 26))} className="p-2 bg-slate-50 dark:bg-[#151517] hover:bg-slate-100 rounded-xl transition-all cursor-pointer" title="Increase text size" id="reader-font-up">
            <ZoomIn className="h-4 w-4 text-slate-700 dark:text-gray-300" />
          </button>
          <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">SIZE</span>
          <button onClick={() => setFontSize(prev => Math.max(prev - 2, 12))} className="p-2 bg-slate-50 dark:bg-[#151517] hover:bg-slate-100 rounded-xl transition-all" title="Decrease text size" id="reader-font-down">
            <ZoomOut className="h-4 w-4 text-slate-700 dark:text-gray-300" />
          </button>
        </div>

        <button onClick={() => setShowChatDrawer(true)} className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-600/10 transition-all cursor-pointer" title="Ask Gemini Assistant" id="reader-ask-ai-trigger">
          <MessageSquare className="h-5 w-5" />
        </button>
      </div>

      {/* 2. MAIN STORY COLUMN */}
      <main className="lg:col-span-8 space-y-8" id="reader-article-column">
        
        {/* Back control for mobile */}
        <button onClick={onBack} className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500 dark:text-emerald-400 bg-slate-50 dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 px-3.5 py-1.5 rounded-full shadow-xs cursor-pointer" id="mobile-back-btn">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to News Nova Feed
        </button>

        {/* Editorial Categories tag */}
        <div className="flex flex-wrap items-center justify-between gap-4" id="reader-upper-dock">
          <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-extrabold px-3 py-1 rounded-lg uppercase tracking-wider">
            {article.category}
          </span>
          <div className="flex items-center gap-2" id="language-translator-wrapper">
            <Globe className="h-4 w-4 text-slate-400 shrink-0" />
            <select 
              value={targetLang || 'English'} 
              onChange={(e) => handleTranslate(e.target.value)}
              className="text-xs bg-slate-100 dark:bg-[#0F0F10] border-none rounded-lg py-1 px-2.5 font-bold text-slate-700 dark:text-gray-300 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              id="translator-select"
            >
              <option value="English">Read in English</option>
              <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
              <option value="Hindi">Hindi (हिन्दी)</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
              <option value="Telugu">Telugu (తెలుగు)</option>
              <option value="Marathi">Marathi (ಮರಾठी)</option>
            </select>
            {isTranslating && <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold animate-pulse">Translating...</span>}
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-light text-slate-900 dark:text-white leading-tight tracking-tight" id="reader-headline">
          {translatedText?.title || article.title}
        </h1>

        {/* AI Translation notice */}
        {translatedText && (
          <div className="bg-emerald-50/55 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-900/45 p-3 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300 transition-colors" id="translation-disclaimer">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 animate-pulse" />
            <span>Translated dynamically by <strong>Gemini 3.5 Flash</strong>. You can switch back to English via the translator dropdown menu.</span>
          </div>
        )}

        {/* Metadata section */}
        <div className="flex flex-wrap items-center justify-between border-b border-slate-100 dark:border-white/10 pb-5 gap-4" id="reader-metadata-section">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-emerald-500 text-black rounded-xl flex items-center justify-center font-black text-base shadow-sm shadow-emerald-500/10">
              {article.author.charAt(0)}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black text-slate-800 dark:text-gray-200">{article.author}</span>
              <span className="text-[10px] text-slate-400 dark:text-gray-500 font-mono">{formatDate(article.publishedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400" id="reader-reading-speed-ticker">
            <span>{article.readTime}</span>
            <span>•</span>
            <span>{article.views} Views</span>
          </div>
        </div>

        {/* Featured Cover Image */}
        <div className="rounded-3xl overflow-hidden h-64 sm:h-96 w-full relative group shadow-sm bg-slate-100 dark:bg-slate-800" id="reader-cover-image">
          <img 
            referrerPolicy="no-referrer"
            src={article.image} 
            alt={article.title} 
            className="w-full h-full object-cover transition-transform duration-500"
          />
        </div>

        {/* 3. AI SUITE: INTEGRATED PODCAST VOICE READER */}
        <section className="bg-slate-50 dark:bg-[#0F0F10] border border-slate-200/60 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-inner" id="ai-voice-podcast-dock">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3" id="voice-branding">
              <div className="h-10 w-10 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-500/15">
                <Volume2 className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-800 dark:text-gray-200 uppercase tracking-widest font-mono flex items-center gap-1">
                  AI VOICE PLAYER <span className="bg-emerald-600 text-white text-[8px] font-mono px-1.5 py-0.5 rounded-full scale-90">BETA</span>
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-gray-400 font-sans leading-relaxed">Listen to the spoken article in real-time</p>
              </div>
            </div>

            {/* Audio Action Controllers */}
            <div className="flex flex-wrap items-center gap-3" id="audio-controllers">
              {/* Voice select */}
              <div className="flex flex-col">
                <label className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-0.5">Voice Tone</label>
                <select 
                  value={audioVoice} 
                  onChange={(e) => setAudioVoice(e.target.value)}
                  className="text-[11px] bg-white dark:bg-[#0A0A0A] border-slate-200 dark:border-white/5 rounded-md py-1 px-2 text-slate-700 dark:text-gray-300 font-medium cursor-pointer"
                  id="voice-select"
                >
                  <option value="default">Default Browser Voice</option>
                  {availableVoices.slice(0, 6).map((voice) => (
                    <option key={voice.name} value={voice.name}>{voice.name} ({voice.lang})</option>
                  ))}
                </select>
              </div>

              {/* Speed Select */}
              <div className="flex flex-col">
                <label className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-0.5">Speed</label>
                <select 
                  value={audioSpeed} 
                  onChange={(e) => {
                    setAudioSpeed(parseFloat(e.target.value));
                    if (isPlaying) {
                      // Restart speech with new speed
                      handlePlayVoice();
                    }
                  }}
                  className="text-[11px] bg-white dark:bg-[#0A0A0A] border-slate-200 dark:border-white/5 rounded-md py-1 px-2 text-slate-700 dark:text-gray-300 font-medium font-mono cursor-pointer"
                  id="speed-select"
                >
                  <option value="0.75">0.75x</option>
                  <option value="1">1.0x</option>
                  <option value="1.25">1.25x</option>
                  <option value="1.5">1.5x</option>
                  <option value="2">2.0x</option>
                </select>
              </div>

              {/* Play / pause buttons */}
              <div className="flex items-center gap-1.5 shrink-0 self-end">
                {isPlaying ? (
                  <button onClick={handlePauseVoice} className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl shadow-md shadow-emerald-600/10 transition-all flex items-center justify-center cursor-pointer" id="audio-pause-btn">
                    <Pause className="h-4 w-4" />
                  </button>
                ) : (
                  <button onClick={handlePlayVoice} className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl shadow-md shadow-emerald-600/10 transition-all flex items-center justify-center cursor-pointer" id="audio-play-btn">
                    <Play className="h-4 w-4" />
                  </button>
                )}
                <button onClick={handleStopVoice} className="p-2.5 bg-slate-200 dark:bg-[#0A0A0A] hover:bg-slate-300 dark:hover:bg-[#151517] text-slate-600 dark:text-gray-400 rounded-xl transition-all cursor-pointer" title="Stop & Reset" id="audio-stop-btn">
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. AI SUITE: ONE-CLICK SUMMARY BOX */}
        <section className="bg-linear-to-tr from-emerald-500/5 to-transparent dark:from-emerald-950/10 dark:to-transparent border border-emerald-500/10 dark:border-white/10 rounded-2xl p-5 space-y-4" id="ai-bullet-summary-panel">
          <div className="flex items-center justify-between" id="summary-header">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-500 animate-pulse" />
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                One-Click AI Summary
              </h3>
            </div>
            {!summary && (
              <button 
                onClick={handleGenerateSummary}
                disabled={isSummarizing}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm shadow-emerald-600/15 flex items-center gap-1.5 cursor-pointer uppercase font-sans"
                id="generate-summary-btn"
              >
                {isSummarizing ? 'Compiling...' : 'Generate Summary'}
              </button>
            )}
          </div>

          {isSummarizing && (
            <div className="flex flex-col items-center justify-center py-6 space-y-3" id="summary-loader">
              <div className="animate-spin rounded-full h-8 w-8 border-3 border-emerald-500 border-t-transparent"></div>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold animate-pulse">Gemini is extracting key bullet points...</span>
            </div>
          )}

          {summary && (
            <div className="bg-white dark:bg-[#0A0A0A] border border-slate-100 dark:border-white/10 p-5 rounded-xl space-y-3 shadow-inner" id="summary-content">
              <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-gray-500 font-mono border-b dark:border-white/10 pb-2">
                <span>COMPILED BY GEMINI 3.5 FLASH</span>
                <span className="text-emerald-500 dark:text-emerald-400 font-bold">★ MULTIMODAL REASONING</span>
              </div>
              <div className="prose prose-sm dark:prose-invert text-slate-700 dark:text-gray-300 leading-relaxed font-sans font-light" id="summary-markdown-body">
                <ul className="list-disc pl-5 space-y-2">
                  {summary.split('\n').map((bullet, i) => {
                    const cleanBullet = bullet.replace(/^-\s*|^\*\s*|^\d+\.\s*/, '').trim();
                    if (cleanBullet === '') return null;
                    return (
                      <li key={i} className="text-xs md:text-sm">{cleanBullet}</li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </section>

        {/* 5. ARTICLE STORY CONTENT BODY */}
        <div 
          className="prose prose-lg dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 font-sans leading-relaxed select-text space-y-5 font-light" 
          style={{ fontSize: `${fontSize}px` }}
          id="reader-content-body"
        >
          {(() => {
            const paragraphs = (translatedText?.content || article.content)
              .split('\n\n')
              .map(p => p.trim())
              .filter(p => p !== '');

            // Always render the very first paragraph immediately
            const firstPara = paragraphs[0];
            const remainingParas = paragraphs.slice(1);

            return (
              <div className="space-y-6">
                {/* Short News First */}
                {firstPara && (
                  <p className="leading-relaxed text-lg font-serif italic text-slate-800 dark:text-gray-100 border-l-4 border-emerald-500 pl-4 py-1">
                    {firstPara.replace(/^[#\-\s*]*/, '')}
                  </p>
                )}

                {/* Sponsored Advertisement Interstitial */}
                {activeAd && !adDismissed && (
                  <div className="my-8 bg-slate-50 dark:bg-[#0A0A0A] border-2 border-emerald-500/20 dark:border-emerald-500/10 rounded-3xl p-5 md:p-6 shadow-xl space-y-4 relative overflow-hidden" id="reader-interstitial-ad">
                    <div className="absolute top-0 right-0 bg-emerald-500 text-black text-[9px] font-mono font-black uppercase px-3 py-1 rounded-bl-xl tracking-wider flex items-center gap-1">
                      <Megaphone className="h-3 w-3 animate-bounce" /> SPONSOR ANNOUNCEMENT
                    </div>

                    <div className="space-y-1.5 pr-20">
                      <span className="text-[10px] text-slate-400 dark:text-gray-500 uppercase tracking-widest font-mono">Sponsored Message from {activeAd.companyName}</span>
                      <h4 className="text-sm md:text-base font-black text-slate-950 dark:text-white uppercase leading-snug">{activeAd.title}</h4>
                    </div>

                    {/* Ad Image / Graphic (clickable) */}
                    <div 
                      onClick={handleAdClick}
                      className="cursor-pointer group relative rounded-2xl overflow-hidden h-44 sm:h-56 bg-slate-200 dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 shadow-inner"
                      id="ad-banner-link"
                    >
                      <img 
                        referrerPolicy="no-referrer"
                        src={activeAd.imageUrl} 
                        alt={activeAd.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 to-transparent flex items-end p-4">
                        <span className="text-[10px] text-emerald-400 font-bold tracking-wider font-mono flex items-center gap-1 uppercase bg-slate-950/40 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                          Visit sponsor website <ExternalLink className="h-3 w-3" />
                        </span>
                      </div>
                    </div>

                    {/* Timer Skip Controller */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-200/50 dark:border-white/5" id="ad-timer-dock">
                      <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed max-w-sm">
                        This ad helps keep NewsNova's high-quality journalism completely free. You can resume reading the rest of the news in {adSecondsLeft}s.
                      </p>

                      {canCancelAd ? (
                        <button
                          onClick={() => setAdDismissed(true)}
                          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-black font-extrabold text-xs px-5 py-3 rounded-xl shadow-lg shadow-emerald-500/10 cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2 animate-pulse border border-emerald-500/20"
                          id="skip-ad-btn"
                        >
                          Cancel Ad & Continue Reading ✕
                        </button>
                      ) : (
                        <div className="w-full sm:w-auto bg-slate-200 dark:bg-[#151517] text-slate-500 dark:text-gray-500 font-bold text-xs px-5 py-3 rounded-xl border border-slate-300/40 dark:border-white/5 flex items-center justify-center gap-2 font-mono uppercase tracking-widest">
                          <span>⏳ Skip enabled in {adSecondsLeft}s</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Remaining paragraphs (flowing normally or blurred/hidden depending on ad state) */}
                <div className={`transition-all duration-500 space-y-5 ${activeAd && !adDismissed ? 'blur-xs opacity-20 select-none pointer-events-none max-h-48 overflow-hidden relative' : ''}`} id="remaining-paragraphs-block">
                  {remainingParas.map((paragraph, idx) => {
                    // Check if subheading
                    if (paragraph.startsWith('## ') || paragraph.startsWith('### ') || (paragraph.length < 50 && paragraph.endsWith(':'))) {
                      return (
                        <h3 key={idx} className="text-lg md:text-xl font-serif font-light text-slate-900 dark:text-white mt-8 mb-4 border-l-3 border-emerald-500 pl-3">
                          {paragraph.replace(/[#]/g, '').trim()}
                        </h3>
                      );
                    }
                    return (
                      <p key={idx} className="leading-relaxed">
                        {paragraph}
                      </p>
                    );
                  })}

                  {/* Mask gradient if ad is not dismissed */}
                  {activeAd && !adDismissed && (
                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white dark:from-[#0B0B0C] to-transparent pointer-events-none" />
                  )}
                </div>
              </div>
            );
          })()}
        </div>

        {/* 5b. J&P AI NEWSROOM ANALYST DESK */}
        <section className="bg-slate-950 border border-emerald-500/25 rounded-3xl p-6 space-y-6 text-white shadow-xl relative overflow-hidden" id="jp-ai-analyst-desk">
          <div className="absolute -top-12 -left-12 h-32 w-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 h-32 w-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4" id="jp-header">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 bg-emerald-500 text-black font-black rounded-xl flex items-center justify-center text-sm shadow-md shadow-emerald-500/10 border border-emerald-400/25 animate-pulse">
                J&P
              </div>
              <div>
                <h3 className="text-xs font-black font-mono uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                  J&P AI NewsRoom Analyst <span className="bg-indigo-600 text-white text-[8px] px-1.5 py-0.5 rounded-full scale-90 font-sans tracking-normal font-bold">CORE v4.0</span>
                </h3>
                <p className="text-[11px] text-slate-400">Autonomous investigative critique & deep numerical data graphing</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">AUTO SCAN ACTIVE</span>
              <span>•</span>
              <span>REFRESHED</span>
            </div>
          </div>

          {isJpLoading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-3" id="jp-loader">
              <div className="relative h-10 w-10">
                <div className="animate-ping absolute inset-0 rounded-full h-full w-full bg-emerald-500/25"></div>
                <div className="animate-spin rounded-full h-10 w-10 border-3 border-emerald-400 border-t-transparent"></div>
              </div>
              <span className="text-xs text-emerald-400 font-mono font-bold animate-pulse uppercase tracking-wider">J&P AI scanning article numbers & compiling graphs...</span>
            </div>
          ) : jpError ? (
            <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-xl text-xs text-rose-400 flex items-center gap-2" id="jp-err-panel">
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
              <span>{jpError}. Operating J&P AI in backup offline parsing.</span>
            </div>
          ) : jpAnalysis ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="jp-analytics-grid">
              
              {/* Bullet points Summary list */}
              <div className="lg:col-span-6 space-y-4" id="jp-bullets-panel">
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest font-mono block">★ CRITICAL INSIGHT SUMMARY</span>
                <ul className="space-y-3">
                  {jpAnalysis.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      <span className="text-emerald-500 select-none font-bold shrink-0">▸</span>
                      <span>{bullet.replace(/^[-*\s]*/, '')}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Analytical Chart Visualizer */}
              <div className="lg:col-span-6 bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4" id="jp-chart-panel">
                <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-2.5">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest font-mono block">DYNAMICAL DATA CHART</span>
                    <h4 className="text-xs font-bold text-white uppercase">{jpAnalysis.chartTitle}</h4>
                  </div>
                  <span className="bg-indigo-500/10 text-indigo-300 text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-indigo-500/20">
                    Unit: {jpAnalysis.chartUnit}
                  </span>
                </div>

                {/* Custom Responsive SVG Horizontal Bar Chart */}
                <div className="space-y-3.5" id="custom-svg-chart">
                  {(() => {
                    const maxVal = Math.max(...jpAnalysis.chartData.map(d => d.value), 1);
                    return jpAnalysis.chartData.map((data, idx) => {
                      const percentageWidth = Math.max((data.value / maxVal) * 100, 4);
                      return (
                        <div key={idx} className="space-y-1" id={`chart-row-${idx}`}>
                          <div className="flex justify-between text-[11px] font-medium text-slate-300">
                            <span className="truncate pr-4">{data.label}</span>
                            <span className="font-mono font-bold text-white shrink-0">
                              {data.value.toLocaleString()} {jpAnalysis.chartUnit.toLowerCase().includes('percent') || jpAnalysis.chartUnit.includes('%') ? '%' : ''}
                            </span>
                          </div>
                          <div className="h-2.5 bg-white/5 rounded-full overflow-hidden w-full relative">
                            {/* Colorful Animated Progress Bar */}
                            <div 
                              className={`h-full rounded-full transition-all duration-1000 bg-linear-to-r ${
                                idx % 3 === 0 
                                  ? 'from-emerald-500 to-teal-400' 
                                  : idx % 3 === 1 
                                    ? 'from-indigo-500 to-purple-400' 
                                    : 'from-amber-500 to-orange-400'
                              }`}
                              style={{ width: `${percentageWidth}%` }}
                            />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

                <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between pt-1">
                  <span>J&P QUANTITATIVE MODEL v4</span>
                  <span className="text-indigo-400 font-bold flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> GRAPH CONSTRUCTED
                  </span>
                </div>
              </div>

            </div>
          ) : null}
        </section>

        {/* 6. RELATED AND SOCIAL REACTION DOCK */}
        <div className="flex items-center justify-between border-t border-b border-slate-100 dark:border-white/10 py-4" id="reader-bottom-reaction-dock">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onLike(article.id)}
              className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer ${
                user?.likedArticles.includes(article.id)
                  ? 'bg-rose-500/10 text-rose-500'
                  : 'bg-slate-50 dark:bg-[#0F0F10] hover:bg-slate-100 dark:hover:bg-[#151517] text-slate-600 dark:text-gray-400'
              }`}
              id="reader-like-btn"
            >
              <Heart className={`h-4.5 w-4.5 ${user?.likedArticles.includes(article.id) ? 'fill-current' : ''}`} />
              <span>{article.likes} Likes</span>
            </button>
            <button 
              onClick={() => onBookmark(article.id)}
              className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer ${
                user?.savedArticles.includes(article.id)
                  ? 'bg-amber-500/10 text-amber-500'
                  : 'bg-slate-50 dark:bg-[#0F0F10] hover:bg-slate-100 dark:hover:bg-[#151517] text-slate-600 dark:text-gray-400'
              }`}
              id="reader-bookmark-btn"
            >
              <Bookmark className={`h-4.5 w-4.5 ${user?.savedArticles.includes(article.id) ? 'fill-current' : ''}`} />
              <span>{user?.savedArticles.includes(article.id) ? 'Bookmarked' : 'Save'}</span>
            </button>
          </div>

          <button 
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs font-bold bg-slate-50 dark:bg-[#0F0F10] hover:bg-slate-100 dark:hover:bg-[#151517] text-slate-600 dark:text-gray-400 px-4 py-2 rounded-xl transition-all relative cursor-pointer"
            id="reader-share-btn"
          >
            {copied ? <Check className="h-4.5 w-4.5 text-emerald-500 animate-scale-up" /> : <Share2 className="h-4.5 w-4.5" />}
            <span>{copied ? 'Link Copied!' : 'Share Article'}</span>
          </button>
        </div>

        {/* 7. REACTION COMMENTS SECTION */}
        <section className="space-y-6 pt-4" id="reader-comments-section">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">
              Reactions ({comments.length})
            </h3>
          </div>

          {/* New Comment submission */}
          <form onSubmit={handlePostComment} className="flex gap-4" id="comment-submission-form">
            <div className="h-10 w-10 bg-slate-200 dark:bg-[#0F0F10] rounded-xl overflow-hidden shrink-0">
              <img src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'} alt="me" className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 space-y-3">
              <textarea
                placeholder={user ? "Share your feedback/critique of this news..." : "Please log in to participate in the conversation."}
                disabled={!user}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-xl p-3 text-sm focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-200"
                rows={3}
                id="comment-textarea"
              />
              {user && (
                <button
                  type="submit"
                  disabled={isPostingComment || commentInput.trim() === ''}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-md shadow-emerald-600/10 float-right uppercase tracking-wider cursor-pointer"
                  id="post-comment-btn"
                >
                  {isPostingComment ? 'Posting...' : 'Post Critique'}
                </button>
              )}
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-5 pt-8 clear-both" id="comments-list">
            {comments.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">Be the first to comment on this article.</div>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="flex gap-4 p-4 bg-slate-50/50 dark:bg-[#0F0F10]/50 border border-slate-100 dark:border-white/10 rounded-2xl" id={`comment-${comment.id}`}>
                  <div className="h-9 w-9 rounded-xl overflow-hidden shrink-0">
                    <img src={comment.userAvatar} alt={comment.userName} className="h-full w-full object-cover" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-gray-200">{comment.userName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{formatDate(comment.createdAt)}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-300 leading-relaxed font-sans font-light">{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

      </main>

      {/* 3. RIGHT COLUMN: TABLE OF CONTENTS & RELATED SIDEBAR (Desktop only) */}
      <aside className="lg:col-span-3 hidden lg:block space-y-8 sticky top-28 self-start" id="reader-aside-column">
        
        {/* Table of Contents widget */}
        {toc.length > 0 && (
          <div className="bg-white dark:bg-[#0F0F10] border border-slate-200/80 dark:border-white/10 rounded-2xl p-5 space-y-4" id="sticky-toc-box">
            <h4 className="text-xs font-black text-slate-800 dark:text-gray-200 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <ListPlus className="h-4 w-4 text-emerald-500" /> Index Outline
            </h4>
            <div className="divide-y divide-slate-50 dark:divide-white/5" id="toc-links">
              {toc.map((item) => (
                <div 
                  key={item.id} 
                  className="py-2.5 text-xs text-slate-500 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors cursor-pointer flex items-center gap-2"
                  onClick={() => {
                    // Quick alert or scroll simulation for visual interactivity
                    const elements = document.getElementsByTagName('p');
                    if (elements.length > 2) {
                      elements[1].scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  id={`toc-item-${item.id}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-gray-700"></span>
                  <span className="line-clamp-1">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ad Space placements placement */}
        <div className="bg-slate-50 dark:bg-[#0F0F10] border border-dashed border-slate-300 dark:border-white/10 p-4 rounded-2xl text-center" id="ad-placement-sidebar">
          <span className="text-[10px] text-slate-400 dark:text-gray-500 font-mono uppercase tracking-wider block mb-1">Sponsored Advertisement</span>
          <div className="bg-white dark:bg-[#0A0A0A] p-4 rounded-xl border border-slate-100 dark:border-white/5 text-xs font-semibold text-slate-700 dark:text-gray-300 shadow-inner">
            <h5 className="font-bold text-emerald-600 dark:text-emerald-400 font-mono tracking-wide">Subscribe to NewsNova Premium</h5>
            <p className="text-[10px] text-slate-500 dark:text-gray-400 mt-1 font-light">Unlock ad-free reading and exclusive AI fact-checks.</p>
          </div>
        </div>

        {/* Related articles list */}
        {relatedArticles.length > 0 && (
          <div className="bg-white dark:bg-[#0F0F10] border border-slate-200/80 dark:border-white/10 rounded-2xl p-5 space-y-4" id="related-articles-box">
            <h4 className="text-xs font-black text-slate-800 dark:text-gray-200 uppercase tracking-widest font-mono">
              Related Coverage
            </h4>
            <div className="space-y-4" id="related-list">
              {relatedArticles.map((rel) => (
                <div 
                  key={rel.id} 
                  onClick={() => onSelectArticle(rel.id)}
                  className="flex gap-3 cursor-pointer group"
                  id={`related-item-${rel.id}`}
                >
                  <div className="h-14 w-14 bg-slate-100 dark:bg-[#0A0A0A] rounded-lg overflow-hidden shrink-0">
                    <img src={rel.image} alt={rel.title} className="h-full w-full object-cover group-hover:scale-103 transition-transform" />
                  </div>
                  <div className="space-y-0.5">
                    <h5 className="text-xs font-serif font-light text-slate-800 dark:text-gray-200 line-clamp-2 leading-snug group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">
                      {rel.title}
                    </h5>
                    <span className="text-[9px] font-mono text-slate-400 block">{rel.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </aside>

      {/* 4. FLOATING AI ASSISTANT CONVERSATION DRAWER ("ASK AI") */}
      {showChatDrawer && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white dark:bg-[#0F0F10] border-l border-slate-200 dark:border-white/10 shadow-2xl z-50 flex flex-col justify-between animate-slide-in" id="ask-ai-drawer">
          
          {/* Drawer Header */}
          <div className="p-4 border-b border-slate-100 dark:border-white/10 flex items-center justify-between bg-emerald-600 text-black" id="drawer-header">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 animate-pulse text-black" />
              <div>
                <h4 className="text-sm font-black uppercase tracking-wider font-mono">Ask Gemini AI</h4>
                <p className="text-[10px] text-emerald-950 font-sans font-medium leading-relaxed">Reading Companion & Assistant</p>
              </div>
            </div>
            <button 
              onClick={() => setShowChatDrawer(false)}
              className="p-1.5 hover:bg-emerald-500 text-black rounded-lg transition-all cursor-pointer"
              id="drawer-close-btn"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" id="drawer-messages-list">
            {messages.length === 0 && (
              <div className="space-y-4 text-center py-10" id="drawer-chat-intro">
                <div className="inline-flex h-12 w-12 bg-emerald-500/10 text-emerald-500 p-3 rounded-full mb-2">
                  <Sparkles className="h-full w-full animate-pulse" />
                </div>
                <h5 className="text-xs font-bold text-slate-800 dark:text-gray-200 uppercase tracking-widest font-mono">Ask Anything About This Article</h5>
                <p className="text-[11px] text-slate-500 dark:text-gray-400 leading-relaxed max-w-xs mx-auto font-light">
                  I can summarize, explain complicated concepts in simple English, translate sections, or discuss outcomes!
                </p>

                {/* Preset Prompt suggestion chips */}
                <div className="flex flex-col gap-2 pt-4" id="starter-prompt-chips">
                  <button onClick={() => handleSendChat("Summarize the key events in 3 sentences.")} className="text-[11px] font-semibold text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/5 hover:border-emerald-500 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer" id="preset-1">
                    "What happened? (3 sentence summary)"
                  </button>
                  <button onClick={() => handleSendChat("Explain this article in simple, basic English.")} className="text-[11px] font-semibold text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/5 hover:border-emerald-500 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer" id="preset-2">
                    "Explain in simple English."
                  </button>
                  <button onClick={() => handleSendChat("What are the key points and who is involved?")} className="text-[11px] font-semibold text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/5 hover:border-emerald-500 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer" id="preset-3">
                    "What are the key points?"
                  </button>
                  <button onClick={() => handleSendChat("Explain the future outlook or what could happen next.")} className="text-[11px] font-semibold text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/5 hover:border-emerald-500 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer" id="preset-4">
                    "What could happen next?"
                  </button>
                </div>
              </div>
            )}

            {messages.map((m, idx) => (
              <div key={idx} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`} id={`chat-msg-${idx}`}>
                {m.role !== 'user' && (
                  <div className="h-7 w-7 bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 rounded-lg flex items-center justify-center shrink-0">
                    <Sparkles className="h-4.5 w-4.5 animate-pulse" />
                  </div>
                )}
                <div className={`p-3 rounded-2xl text-xs sm:text-sm leading-relaxed max-w-[80%] font-sans ${m.role === 'user' ? 'bg-emerald-600 text-black font-semibold shadow-sm shadow-emerald-600/10' : 'bg-slate-100 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/5 text-slate-800 dark:text-gray-200 shadow-xs font-light'}`}>
                  {m.content}
                </div>
              </div>
            ))}

            {isSendingMessage && (
              <div className="flex gap-2.5" id="chat-msg-loader">
                <div className="h-7 w-7 bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 rounded-lg flex items-center justify-center shrink-0 animate-pulse">
                  <Sparkles className="h-4.5 w-4.5 animate-spin" />
                </div>
                <div className="p-3 bg-slate-100 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/5 rounded-2xl text-xs text-slate-500 animate-pulse flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce"></span>
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce delay-100"></span>
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-bounce delay-200"></span>
                  <span className="font-light">Gemini is reading...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input control block */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendChat(); }}
            className="p-3 border-t border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-[#0A0A0A] flex gap-2"
            id="drawer-input-form"
          >
            <input
              type="text"
              placeholder="Ask AI details..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500"
              id="drawer-text-input"
            />
            <button 
              type="submit"
              disabled={isSendingMessage || chatInput.trim() === ''}
              className="bg-emerald-600 hover:bg-emerald-500 text-black p-2 rounded-xl transition-all shadow-sm cursor-pointer"
              id="drawer-send-btn"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
