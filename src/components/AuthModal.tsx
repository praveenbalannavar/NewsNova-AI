/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { X, Sparkles, LogIn, UserPlus, KeyRound, Mail, ShieldAlert, Sparkle } from 'lucide-react';
import { User } from '../types';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export default function AuthModal({ onClose, onLoginSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
    const payload = isLogin ? { email, password } : { name, email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        onLoginSuccess(data.user);
        onClose();
      } else {
        const data = await res.json();
        setError(data.error || 'Authentication failed. Please verify credentials.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to auth service failed.');
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Bypass login for rapid review
  const handleQuickDemoLogin = async (role: 'Owner' | 'Subscriber') => {
    setError('');
    setLoading(true);
    const demoEmail = role === 'Owner' ? 'owner@newsnova.ai' : 'subscriber@newsnova.ai';
    const demoPassword = 'password123';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPassword })
      });

      if (res.ok) {
        const data = await res.json();
        onLoginSuccess(data.user);
        onClose();
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load demo session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 dark:bg-[#0A0A0A]/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans animate-fade-in" id="auth-modal-overlay">
      <div className="bg-white dark:bg-[#0F0F10] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden p-6 relative space-y-6" id="auth-modal-card">
        
        {/* Close trigger button */}
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 dark:hover:bg-[#151517] rounded-lg text-slate-400 transition-all cursor-pointer" id="close-auth-btn">
          <X className="h-4.5 w-4.5" />
        </button>

        {/* Branding header */}
        <div className="space-y-1 text-center" id="auth-header">
          <div className="inline-flex bg-emerald-500/10 text-emerald-500 p-2.5 rounded-full mb-1 animate-pulse">
            <KeyRound className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-serif font-light text-slate-950 dark:text-white uppercase tracking-tight">
            {isLogin ? 'Welcome Back' : 'Join NewsNova AI'}
          </h2>
          <p className="text-xs text-slate-500">
            {isLogin ? 'Access your bookmarks, critiques, and briefings' : 'Create an account to gain full access'}
          </p>
        </div>

        {/* Alert message if any */}
        {error && (
          <div className="bg-rose-50/70 dark:bg-rose-950/20 border border-rose-150 text-rose-700 dark:text-rose-400 p-3 rounded-xl flex items-center gap-2 text-xs" id="auth-error-box">
            <ShieldAlert className="h-4 w-4 shrink-0 animate-bounce" />
            <span>{error}</span>
          </div>
        )}

        {/* Form panel */}
        <form onSubmit={handleSubmit} className="space-y-4" id="auth-form">
          {!isLogin && (
            <div className="space-y-1.5" id="form-field-name">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Full Name</label>
              <input
                type="text"
                required
                placeholder="Enter your name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500"
                id="name-input"
              />
            </div>
          )}

          <div className="space-y-1.5" id="form-field-email">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g. subscriber@newsnova.ai"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500"
              id="email-input"
            />
          </div>

          <div className="space-y-1.5" id="form-field-password">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Secure Password</label>
            <input
              type="password"
              required
              placeholder="Enter secure password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-800 dark:text-gray-200 focus:border-emerald-500"
              id="password-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-black text-xs font-bold py-3 rounded-xl transition-all shadow-md uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
            id="auth-submit-btn"
          >
            {isLogin ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {loading ? 'Processing...' : isLogin ? 'Authenticate Session' : 'Register Member'}
          </button>
        </form>

        {/* Toggle between login / signup */}
        <div className="text-center" id="auth-toggle">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-[11px] font-semibold text-slate-500 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors cursor-pointer"
            id="auth-mode-toggle-btn"
          >
            {isLogin ? "Don't have an account? Sign up here" : 'Already registered? Log in instead'}
          </button>
        </div>

        {/* DEMO DIRECT CODES GATEWAY (Extremely user-friendly testing block) */}
        <div className="border-t border-slate-100 dark:border-white/10 pt-5 space-y-3" id="demo-bypass-panel">
          <span className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest block text-center">
            ★ Demonstration Testing Bypass
          </span>
          <div className="grid grid-cols-2 gap-3" id="demo-buttons-grid">
            <button
              onClick={() => handleQuickDemoLogin('Owner')}
              className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 text-[10px] font-extrabold py-2.5 px-2 rounded-xl transition-all uppercase tracking-wide flex items-center justify-center gap-1 cursor-pointer"
              id="demo-owner-btn"
            >
              <Sparkles className="h-3 w-3 animate-pulse" /> Login as Owner
            </button>
            <button
              onClick={() => handleQuickDemoLogin('Subscriber')}
              className="bg-slate-100 dark:bg-[#0A0A0A]/80 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-white/10 text-[10px] font-extrabold py-2.5 px-2 rounded-xl transition-all uppercase tracking-wide flex items-center justify-center gap-1 cursor-pointer"
              id="demo-subscriber-btn"
            >
              <Sparkle className="h-3 w-3" /> Login Subscriber
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
