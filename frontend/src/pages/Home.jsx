import React from 'react';
import { Brain, HeartPulse, Sparkles, ShieldCheck, ArrowRight, Activity, TrendingUp, CheckCircle2, Award, Zap } from 'lucide-react';

export default function Home({ onGetStarted, onTakeAssessment }) {
  return (
    <div className="space-y-16 py-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-12">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold tracking-wide uppercase shadow-lg shadow-teal-500/5 animate-float">
            <Sparkles className="w-3.5 h-3.5 text-teal-400" />
            AI-Powered Student Mental Health Assessment
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Understand Your Mind with <br className="hidden sm:inline" />
            <span className="text-gradient-teal">Intelligent AI Care</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Take a 1-minute daily assessment. Our trained Machine Learning model predicts stress, anxiety, and depression risks to deliver instant, personalized wellness steps.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={onTakeAssessment}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-base shadow-xl shadow-teal-500/25 hover:shadow-teal-500/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              Start Daily Assessment
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-4 rounded-xl glass-panel glass-panel-hover text-white font-semibold text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-cyan-400" />
              Explore Prototype
            </button>
          </div>

          {/* Quick Metrics Badge */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-medium">
            <div className="flex items-center gap-2 bg-slate-900/60 px-3.5 py-2 rounded-lg border border-slate-800">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>RandomForest Model</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/60 px-3.5 py-2 rounded-lg border border-slate-800">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>93.5% Model Accuracy</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/60 px-3.5 py-2 rounded-lg border border-slate-800">
              <Activity className="w-4 h-4 text-indigo-400" />
              <span>Instant AI Result</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Result Card Preview */}
      <section className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <span className="text-xs uppercase tracking-widest text-teal-400 font-bold">Interactive Preview</span>
          <h2 className="text-2xl font-bold text-white mt-1">What Your AI Result Looks Like</h2>
        </div>

        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-700/60 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex items-center justify-between pb-6 border-b border-slate-800">
            <div>
              <span className="text-xs uppercase tracking-wider text-teal-400 font-bold">Sample Mental Health Status</span>
              <h3 className="text-xl font-extrabold text-white mt-1">Daily Assessment Output</h3>
            </div>
            <span className="px-3 py-1 rounded-full bg-teal-500/10 text-teal-300 text-xs font-semibold border border-teal-500/30">
              RandomForest AI
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6">
            {/* Stress level card */}
            <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Stress Level</span>
              <div className="text-2xl font-bold text-amber-400 mt-1 flex items-baseline gap-2">
                Moderate <span className="text-sm font-semibold text-amber-500/80">(63%)</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-amber-400 h-full rounded-full w-[63%]"></div>
              </div>
            </div>

            {/* Depression risk card */}
            <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Depression Risk</span>
              <div className="text-2xl font-bold text-emerald-400 mt-1 flex items-center gap-2">
                Low <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              </div>
              <p className="text-xs text-slate-400 mt-2">Optimal study & routine balance detected.</p>
            </div>

            {/* Anxiety risk card */}
            <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-800">
              <span className="text-xs text-slate-400 font-medium">Anxiety Risk</span>
              <div className="text-2xl font-bold text-amber-400 mt-1 flex items-center gap-2">
                Medium <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              </div>
              <p className="text-xs text-slate-400 mt-2">Mild academic workload stress detected.</p>
            </div>
          </div>

          {/* Sample Recommendations */}
          <div className="pt-4 border-t border-slate-800">
            <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-400" /> Tailored Wellness Recommendation Checklist
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Take a 10-minute mindful walk</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Practice breathing exercises (4-4-4 technique)</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Sleep at least 7 hours tonight</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Listen to calming ambient music</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs uppercase tracking-widest text-indigo-400 font-bold">Prototype Architecture</span>
          <h2 className="text-3xl font-bold text-white mt-1">Core Features</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <HeartPulse className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Daily Questionnaire</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Track stress level (1–10), sleep hours, study/work time, physical activity, appetite, social interaction, and optional daily journal.
            </p>
          </div>

          <div className="glass-panel glass-panel-hover p-6 rounded-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">RandomForest Classifier</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              FastAPI backend evaluates inputs against an ML model trained on student depression & stress survey data with 93.5% prediction accuracy.
            </p>
          </div>

          <div className="glass-panel glass-panel-hover p-6 rounded-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Interactive Dashboard</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Visualize stress graphs over time, track mood history, and review past assessment predictions with Chart.js analytics.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
