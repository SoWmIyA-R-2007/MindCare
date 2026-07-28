import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Circle, AlertTriangle, ShieldCheck, Heart, ArrowRight, RefreshCw } from 'lucide-react';

export default function Result({ resultData, onNavigateDashboard, onReassess }) {
  const [recommendations, setRecommendations] = useState(resultData?.recommendations || []);

  if (!resultData) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="p-4 rounded-full bg-slate-900 w-16 h-16 mx-auto flex items-center justify-center text-teal-400">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">No Recent AI Result Found</h2>
        <p className="text-sm text-slate-400">Complete your daily assessment to view your mental health risk classification and recommendations.</p>
        <button
          onClick={onReassess}
          className="px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-teal-500/20 cursor-pointer"
        >
          Take Assessment Now
        </button>
      </div>
    );
  }

  const { stress_level, stress_percent, depression_risk, anxiety_risk, journal_summary } = resultData;

  const handleToggleRec = async (recId, currentStatus) => {
    const newStatus = !currentStatus;
    setRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, completed: newStatus } : r))
    );

    try {
      await fetch('/api/recommendation/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rec_id: recId, completed: newStatus }),
      });
    } catch (e) {
      console.error('Failed to toggle recommendation', e);
    }
  };

  const getRiskBadge = (level) => {
    if (level === 'Low') return { bg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', dot: 'bg-emerald-400' };
    if (level === 'Medium') return { bg: 'bg-amber-500/15 text-amber-300 border-amber-500/30', dot: 'bg-amber-400' };
    return { bg: 'bg-rose-500/15 text-rose-300 border-rose-500/30', dot: 'bg-rose-400' };
  };

  const getStressText = (pct) => {
    if (pct < 40) return { label: 'Low', color: 'text-emerald-400', bar: 'bg-emerald-400' };
    if (pct < 75) return { label: 'Moderate', color: 'text-amber-400', bar: 'bg-amber-400' };
    return { label: 'High', color: 'text-rose-400', bar: 'bg-rose-400' };
  };

  const stressInfo = getStressText(stress_percent || 63);
  const depBadge = getRiskBadge(depression_risk || 'Low');
  const anxBadge = getRiskBadge(anxiety_risk || 'Medium');

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-cyan-400" /> Trained RandomForest Model Output
        </div>
        <h1 className="text-3xl font-extrabold text-white">Mental Health Status</h1>
        <p className="text-xs text-slate-400 font-mono">Assessment Date: {resultData.assessment_date || new Date().toISOString().split('T')[0]}</p>
      </div>

      {/* Primary Results Display Box (Matching User Prompt layout format) */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6 shadow-2xl">
        {/* Stress Metric */}
        <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-300">Stress</span>
            <span className={`text-lg font-bold ${stressInfo.color}`}>
              {stressInfo.label} ({stress_percent || 63}%)
            </span>
          </div>
          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-500 ${stressInfo.bar}`} style={{ width: `${stress_percent || 63}%` }}></div>
          </div>
        </div>

        {/* Depression & Anxiety Risk Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-medium block">Depression Risk</span>
              <span className="text-lg font-bold text-white mt-1 block">{depression_risk || 'Low'}</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${depBadge.bg}`}>
              <span className={`w-2 h-2 rounded-full ${depBadge.dot}`}></span> {depression_risk || 'Low'}
            </span>
          </div>

          <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-medium block">Anxiety Risk</span>
              <span className="text-lg font-bold text-white mt-1 block">{anxiety_risk || 'Medium'}</span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${anxBadge.bg}`}>
              <span className={`w-2 h-2 rounded-full ${anxBadge.dot}`}></span> {anxiety_risk || 'Medium'}
            </span>
          </div>
        </div>

        {/* Journal Sentiment Analysis Insight */}
        {journal_summary && (
          <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/20 text-xs text-teal-200 flex items-start gap-2.5">
            <Heart className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block text-white mb-0.5">Journal Emotion Analysis</span>
              <span>{journal_summary}</span>
            </div>
          </div>
        )}

        {/* Actionable Recommendations Checklist */}
        <div className="pt-4 border-t border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-400" />
              Personalized Recommendations
            </h3>
            <span className="text-xs text-slate-400 font-mono">Interactive Checklist</span>
          </div>

          <div className="space-y-2.5">
            {recommendations.map((rec) => (
              <div
                key={rec.id || rec.title}
                onClick={() => rec.id && handleToggleRec(rec.id, rec.completed)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                  rec.completed
                    ? 'bg-teal-500/10 border-teal-500/30 text-teal-200 line-through opacity-80'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 text-white'
                }`}
              >
                {rec.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <span className="font-semibold text-sm block">{rec.title}</span>
                  {rec.detail && <span className="text-xs text-slate-400 font-normal no-underline block mt-0.5">{rec.detail}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Action buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          onClick={onReassess}
          className="w-full sm:w-auto px-6 py-3 rounded-xl glass-panel glass-panel-hover text-slate-300 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-teal-400" /> Re-take Assessment
        </button>

        <button
          onClick={onNavigateDashboard}
          className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-sm shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 cursor-pointer"
        >
          View Mood Dashboard <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
