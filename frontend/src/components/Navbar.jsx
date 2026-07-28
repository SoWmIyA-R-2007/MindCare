import React from 'react';
import { Brain, HeartPulse, LayoutDashboard, Home, LogIn, LogOut, Sparkles, Database } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, user, onLogout, onGuestLogin }) {
  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <Brain className="w-6 h-6 text-slate-950 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white flex items-center gap-1.5">
                MindCare <span className="text-gradient-teal">AI</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-slate-400 font-medium">Student Wellness</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                activeTab === 'home'
                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Home className="w-4 h-4" /> Home
            </button>

            <button
              onClick={() => setActiveTab('assessment')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                activeTab === 'assessment'
                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <HeartPulse className="w-4 h-4 text-teal-400" /> Daily Assessment
            </button>

            <button
              onClick={() => setActiveTab('result')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                activeTab === 'result'
                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Sparkles className="w-4 h-4 text-cyan-400" /> AI Result
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-indigo-400" /> Dashboard
            </button>

            <button
              onClick={() => setActiveTab('info')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                activeTab === 'info'
                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Database className="w-4 h-4 text-cyan-400" /> Dataset & AI Info
            </button>
          </nav>

          {/* User Profile / Auth Action */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-semibold text-white">{user.full_name || 'Student User'}</span>
                  <span className="text-xs text-teal-400 font-mono flex items-center justify-end gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse"></span> Signed In
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-2 rounded-lg bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700/50 hover:border-rose-500/30 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={onGuestLogin}
                  className="px-3 py-1.5 text-xs font-semibold text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 rounded-lg transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" /> Quick Demo
                </button>
                <button
                  onClick={() => setActiveTab('auth')}
                  className="px-3.5 py-1.5 text-sm font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-all flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" /> Login
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden border-t border-slate-800/80 py-2 justify-around text-[11px]">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-0.5 p-1 ${activeTab === 'home' ? 'text-teal-400' : 'text-slate-400'}`}
          >
            <Home className="w-3.5 h-3.5" /> Home
          </button>
          <button 
            onClick={() => setActiveTab('assessment')}
            className={`flex flex-col items-center gap-0.5 p-1 ${activeTab === 'assessment' ? 'text-teal-400' : 'text-slate-400'}`}
          >
            <HeartPulse className="w-3.5 h-3.5" /> Assess
          </button>
          <button 
            onClick={() => setActiveTab('result')}
            className={`flex flex-col items-center gap-0.5 p-1 ${activeTab === 'result' ? 'text-teal-400' : 'text-slate-400'}`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Result
          </button>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-0.5 p-1 ${activeTab === 'dashboard' ? 'text-teal-400' : 'text-slate-400'}`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('info')}
            className={`flex flex-col items-center gap-0.5 p-1 ${activeTab === 'info' ? 'text-teal-400' : 'text-slate-400'}`}
          >
            <Database className="w-3.5 h-3.5" /> Info
          </button>
        </div>
      </div>
    </header>
  );
}
