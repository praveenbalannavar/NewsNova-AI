/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Sparkles, X, Flame, ShieldAlert, Zap, Globe, Compass } from 'lucide-react';

interface DailyDigestProps {
  onClose: () => void;
}

export default function DailyDigest({ onClose }: DailyDigestProps) {
  const [digest, setDigest] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDigest = async () => {
      try {
        const res = await fetch('/api/ai/digest');
        if (res.ok) {
          const data = await res.json();
          setDigest(data.digest || '');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDigest();
  }, []);

  return (
    <div className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans animate-fade-in" id="daily-digest-overlay">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col h-[80vh]" id="daily-digest-card">
        
        {/* Banner header with animated gradient */}
        <div className="p-6 bg-linear-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white relative shrink-0" id="digest-banner-header">
          <div className="absolute top-4 right-4">
            <button onClick={onClose} className="p-1.5 hover:bg-white/15 rounded-lg text-white/90 transition-all cursor-pointer" id="close-digest-header-btn">
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase" id="digest-badge">
              <Sparkles className="h-3 w-3 animate-spin-slow text-amber-200" /> GEMINI COGNITIVE DIGEST
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight leading-none">
              Daily Intelligence Briefing
            </h2>
            <p className="text-[11px] text-indigo-150 font-medium">
              Summarizing platform bulletins for {new Date().toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Digest text content box */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" id="digest-body">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4" id="digest-loader">
              <div className="animate-spin rounded-full h-9 w-9 border-3 border-indigo-500 border-t-transparent"></div>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold animate-pulse uppercase tracking-wider font-mono">
                Gemini is parsing todays events...
              </p>
            </div>
          ) : (
            <div className="space-y-6 text-slate-700 dark:text-slate-300" id="digest-rich-content">
              
              {/* Fact checks banner block */}
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex gap-3 text-xs" id="digest-welcome-box">
                <Compass className="h-5 w-5 text-indigo-600 shrink-0" />
                <p className="leading-relaxed">
                  Welcome to your Daily Intel. This report compiles, cross-references, and analyzes the state of reporting across Bengaluru, Karnataka, and globally. Let's explore today's key highlights.
                </p>
              </div>

              {/* Parsed paragraphs/bullets */}
              <div className="prose prose-sm leading-relaxed space-y-4 font-sans select-text text-sm" id="digest-paragraphs">
                {digest.split('\n\n').map((para, i) => {
                  const trimmed = para.trim();
                  if (trimmed === '') return null;

                  // Heading detect
                  if (trimmed.startsWith('## ') || trimmed.startsWith('### ') || (trimmed.length < 50 && trimmed.endsWith(':'))) {
                    return (
                      <h4 key={i} className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-mono border-l-2 border-indigo-500 pl-2 mt-6 mb-2">
                        {trimmed.replace(/#|:/g, '').trim()}
                      </h4>
                    );
                  }

                  // Bullet point detect
                  if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
                    return (
                      <div key={i} className="flex gap-2.5 items-start pl-2" id={`digest-bullet-${i}`}>
                        <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0"></span>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {trimmed.replace(/^[-*]\s*/, '').trim()}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <p key={i} className="leading-relaxed text-xs sm:text-sm">
                      {trimmed}
                    </p>
                  );
                })}
              </div>

            </div>
          )}
        </div>

        {/* Digest Footer Close */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/20 flex items-center justify-between shrink-0" id="digest-footer">
          <span className="text-[10px] text-slate-400 font-mono">Secured by Gemini Guardrails</span>
          <button 
            onClick={onClose}
            className="bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2 rounded-xl transition-all uppercase tracking-wider cursor-pointer"
            id="close-digest-footer-btn"
          >
            Acknowledge Briefing
          </button>
        </div>

      </div>
    </div>
  );
}
