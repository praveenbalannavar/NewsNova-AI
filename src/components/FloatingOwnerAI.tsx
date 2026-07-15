/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Sparkles, MessageSquare, Send, X, ArrowUpRight, ShieldCheck,
  Newspaper, CheckSquare, RefreshCw, FileText, Share2, Mail
} from 'lucide-react';
import { User, Article } from '../types';

interface FloatingOwnerAIProps {
  user: User | null;
  onInsertArticleDraft: (draft: Partial<Article>) => void;
}

export default function FloatingOwnerAI({
  user,
  onInsertArticleDraft
}: FloatingOwnerAIProps) {
  // Access gate
  if (!user || !['Owner', 'Admin', 'Editor'].includes(user.role)) return null;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string; actions?: any }[]>([
    { 
      role: 'assistant', 
      content: `Hello ${user.name}! I am your secure NewsNova AI Editorial Copilot. How can I assist you with news generation or website management today?` 
    }
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async (presetText?: string, specificAction?: string) => {
    const textToSend = presetText || input;
    if (!textToSend || textToSend.trim() === '') return;

    setMessages(prev => [...prev, { role: 'user', content: textToSend }]);
    setInput('');
    setIsSending(true);

    try {
      // 1. Check if the owner requested a complete news generation seed
      const lowerText = textToSend.toLowerCase();
      if (lowerText.startsWith('generate news') || specificAction === 'generate_news') {
        const seedPrompt = textToSend.replace(/^generate news about\s*|^generate news\s*/i, '').trim();
        
        // Fetch generated structured article layout from Gemini
        const res = await fetch('/api/ai/editorial/generate', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user.id}`
          },
          body: JSON.stringify({ prompt: seedPrompt || 'India latest AI developments' })
        });

        if (res.ok) {
          const data = await res.json();
          const draft = data.articleDraft;
          
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: `I have successfully compiled a professional news article titled "${draft.title}". I've inserted this draft directly into your editorial news creator. Review the pre-filled form, run any additional fact-checks, and click Publish when you are ready to file!`,
            actions: { type: 'draft_inserted', draft }
          }]);

          // Trigger inserting draft and open publisher editor form
          onInsertArticleDraft({
            title: draft.title,
            summary: draft.summary,
            content: draft.content,
            category: draft.category || 'Technology',
            author: user.name,
            readTime: '4 min read',
            image: `https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80`, // seed visual
            isDraft: true,
            isFeatured: false,
            tags: draft.tags || ['AI', 'Tech']
          });
        } else {
          const err = await res.json();
          setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.error || 'Failed to auto-generate news article draft.'}` }]);
        }
      } else {
        // 2. Handle standard assistant chat (Website management, text improve, etc)
        const actionMap = specificAction || 'rewrite';
        const endpoint = specificAction ? '/api/ai/editorial/improve' : null;

        let res;
        if (endpoint) {
          res = await fetch(endpoint, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${user.id}`
            },
            body: JSON.stringify({ content: textToSend, action: actionMap })
          });
        } else {
          // General chat/Website Q&A fallback
          res = await fetch('/api/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              articleId: 'art-1', // default context article
              userMessage: `You are an expert website management coach. Answer this query about managing the NewsNova AI news platform: "${textToSend}"`
            })
          });
        }

        if (res.ok) {
          const data = await res.json();
          setMessages(prev => [...prev, { role: 'assistant', content: data.result || data.reply }]);
        } else {
          const err = await res.json();
          setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.error || 'Failed to assist.'}` }]);
        }
      }
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: `Failure: ${err.message || 'API connection failed.'}` }]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 font-sans" id="owner-ai-copilot-root">
      
      {/* Floating Panel Box */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[500px] bg-slate-900 text-white rounded-3xl shadow-2xl border border-slate-800 flex flex-col justify-between overflow-hidden animate-slide-in-up" id="owner-ai-panel">
          
          {/* Panel Header */}
          <div className="p-4 bg-linear-to-tr from-indigo-700 via-purple-700 to-pink-600 border-b border-slate-800 flex items-center justify-between" id="panel-header">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 animate-pulse" />
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest font-mono">Editorial Copilot</h4>
                <p className="text-[10px] text-indigo-100 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Owner Session Authorized
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-white" id="panel-close-btn">
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" id="panel-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`} id={`panel-msg-${idx}`}>
                {m.role !== 'user' && (
                  <div className="h-7 w-7 bg-indigo-950 text-indigo-400 border border-indigo-900 rounded-lg flex items-center justify-center shrink-0">
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}
                <div className={`p-3 rounded-2xl text-xs leading-relaxed max-w-[80%] ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 border border-slate-800 text-slate-100'}`}>
                  {m.content}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex gap-2.5 animate-pulse" id="panel-loading">
                <div className="h-7 w-7 bg-indigo-950 text-indigo-400 border border-indigo-900 rounded-lg flex items-center justify-center shrink-0">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                </div>
                <div className="p-3 bg-slate-800 rounded-2xl text-xs text-slate-400 flex items-center gap-1.5">
                  <span>Gemini is drafting article context...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick task-oriented action buttons */}
          <div className="p-2 border-t border-slate-800/60 bg-slate-950/80 grid grid-cols-2 gap-1.5 text-[10px] uppercase font-bold text-center" id="panel-quick-actions">
            <button 
              onClick={() => handleSend("Generate news about India's latest AI developments", 'generate_news')}
              className="flex items-center justify-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 py-1.5 rounded-lg text-slate-300 transition-colors cursor-pointer"
              id="action-gen-ai-news"
            >
              <Newspaper className="h-3 w-3 text-indigo-400" /> Generate AI News
            </button>
            <button 
              onClick={() => handleSend("Write a high-converting newsletter promoting our digital economy", 'newsletter')}
              className="flex items-center justify-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 py-1.5 rounded-lg text-slate-300 transition-colors cursor-pointer"
              id="action-gen-newsletter"
            >
              <Mail className="h-3 w-3 text-pink-400" /> Draft Newsletter
            </button>
            <button 
              onClick={() => handleSend("Create social media posts promoting Karnataka beyond Bengaluru", 'social_post')}
              className="flex items-center justify-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 py-1.5 rounded-lg text-slate-300 transition-colors cursor-pointer"
              id="action-gen-social"
            >
              <Share2 className="h-3 w-3 text-blue-400" /> Social Media Pack
            </button>
            <button 
              onClick={() => handleSend("Suggest 5 trending tech topics for Karnataka this week", 'seo_title')}
              className="flex items-center justify-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 py-1.5 rounded-lg text-slate-300 transition-colors cursor-pointer"
              id="action-gen-seo"
            >
              <FileText className="h-3 w-3 text-amber-400" /> SEO & Trends
            </button>
          </div>

          {/* Interactive Chat Form */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="p-3 border-t border-slate-800 bg-slate-950 flex gap-2"
            id="panel-input-form"
          >
            <input
              type="text"
              placeholder="e.g. 'Generate news about...'"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-white placeholder-slate-500 focus:border-indigo-500"
              id="panel-text-input"
            />
            <button type="submit" disabled={isSending || input.trim() === ''} className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-xl transition-all shadow-md" id="panel-send-btn">
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>

        </div>
      )}

      {/* Floating Circle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-linear-to-tr from-indigo-600 via-purple-600 to-pink-500 hover:scale-105 active:scale-95 text-white p-3.5 rounded-full shadow-2xl transition-all cursor-pointer flex items-center justify-center border border-white/20"
        title="Owner's Editorial Assistant"
        id="owner-floating-circle-btn"
      >
        <Sparkles className="h-6 w-6 animate-pulse" />
      </button>

    </div>
  );
}
