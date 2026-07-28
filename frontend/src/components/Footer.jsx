import React from 'react';
import { Brain, ShieldCheck, Heart, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 mt-20 text-slate-400 py-10 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Brain className="w-5 h-5 text-teal-400" />
              <span className="text-lg font-bold text-white tracking-tight">MindCare AI</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Empowering students with daily mental health self-assessments, ML-driven stress and risk classification, and actionable wellness recommendations.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider">AI Classification Engine</h4>
            <div className="flex flex-col space-y-1.5 text-xs text-slate-400">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-400" /> RandomForest ML Classification (93%+ Accuracy)
              </span>
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" /> DASS-21 Stress Scale & Student Dataset Alignment
              </span>
              <span className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-400" /> Emotion & Sentiment Journal Processing
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider">Privacy & Purpose</h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              MindCare AI is an educational working prototype designed to support self-reflection and proactive stress tracking. For acute psychological distress, please consult a certified mental health professional.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <span>&copy; {new Date().getFullYear()} MindCare AI Prototype. All rights reserved.</span>
          <div className="flex items-center space-x-4 mt-3 sm:mt-0 font-medium">
            <span className="hover:text-slate-300">FastAPI Backend</span>
            <span>•</span>
            <span className="hover:text-slate-300">Scikit-Learn ML</span>
            <span>•</span>
            <span className="hover:text-slate-300">React + Vite</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
