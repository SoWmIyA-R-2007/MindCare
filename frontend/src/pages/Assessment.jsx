import React, { useState } from 'react';
import { HeartPulse, Moon, BookOpen, Activity, Utensils, Users, Edit3, Sparkles, Send, Flame, AlertCircle } from 'lucide-react';

export default function Assessment({ user, onSubmitSuccess }) {
  const [stressLevel, setStressLevel] = useState(6);
  const [sleepDuration, setSleepDuration] = useState(6.5);
  const [studyHours, setStudyHours] = useState(6.0);
  const [physicalActivity, setPhysicalActivity] = useState(2);
  const [appetite, setAppetite] = useState(2);
  const [socialInteraction, setSocialInteraction] = useState(3);
  const [academicPressure, setAcademicPressure] = useState(3);
  const [journalEntry, setJournalEntry] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getStressLabel = (val) => {
    if (val <= 3) return { text: 'Mild / Relaxed', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
    if (val <= 6) return { text: 'Moderate Stress', color: 'text-amber-400', bg: 'bg-amber-500/10' };
    return { text: 'High Stress Alert', color: 'text-rose-400', bg: 'bg-rose-500/10' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.user_id || 1,
          stress_level: Number(stressLevel),
          sleep_duration: Number(sleepDuration),
          study_hours: Number(studyHours),
          physical_activity: Number(physicalActivity),
          appetite: Number(appetite),
          social_interaction: Number(socialInteraction),
          academic_pressure: Number(academicPressure),
          journal_entry: journalEntry,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to submit assessment');
      }

      onSubmitSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const stressInfo = getStressLabel(stressLevel);

  return (
    <div className="max-w-3xl mx-auto py-6 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold">
          <HeartPulse className="w-4 h-4 text-teal-400" /> Daily Mental Health Assessment
        </div>
        <h1 className="text-3xl font-extrabold text-white">How are you feeling today?</h1>
        <p className="text-sm text-slate-300">Answer 7 quick questions for instant ML stress & risk classification.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Stress Level Slider */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-base font-semibold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400" />
              1. Overall Stress Level (1–10)
            </label>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${stressInfo.bg} ${stressInfo.color} border border-slate-700`}>
              {stressLevel} / 10 • {stressInfo.text}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            step="1"
            value={stressLevel}
            onChange={(e) => setStressLevel(e.target.value)}
            className="w-full h-3 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 font-medium px-1">
            <span>1 - Relaxed</span>
            <span>5 - Moderate</span>
            <span>10 - Extreme</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 2. Sleep Hours */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <Moon className="w-4 h-4 text-indigo-400" />
              2. Sleep Duration (Hours)
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="number"
                min="1"
                max="14"
                step="0.5"
                value={sleepDuration}
                onChange={(e) => setSleepDuration(e.target.value)}
                className="w-24 glass-input rounded-xl px-3 py-2 text-center text-base font-bold text-teal-300"
              />
              <span className="text-xs text-slate-400">Hours slept last night</span>
            </div>
          </div>

          {/* 3. Study / Work Hours */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              3. Study / Work Hours
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="number"
                min="0"
                max="16"
                step="0.5"
                value={studyHours}
                onChange={(e) => setStudyHours(e.target.value)}
                className="w-24 glass-input rounded-xl px-3 py-2 text-center text-base font-bold text-cyan-300"
              />
              <span className="text-xs text-slate-400">Hours spent studying today</span>
            </div>
          </div>

          {/* 4. Physical Activity */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              4. Physical Activity
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  type="button"
                  key={lvl}
                  onClick={() => setPhysicalActivity(lvl)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    physicalActivity === lvl
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-md'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {lvl} {lvl === 1 ? 'Low' : lvl === 5 ? 'High' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Appetite */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <Utensils className="w-4 h-4 text-amber-400" />
              5. Dietary / Appetite
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 1, label: 'Poor / Low' },
                { val: 2, label: 'Moderate' },
                { val: 3, label: 'Healthy' },
              ].map((item) => (
                <button
                  type="button"
                  key={item.val}
                  onClick={() => setAppetite(item.val)}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    appetite === item.val
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-md'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Social Interaction */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              6. Social Interaction
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  type="button"
                  key={lvl}
                  onClick={() => setSocialInteraction(lvl)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    socialInteraction === lvl
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 shadow-md'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* 7. Academic Pressure */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              7. Academic Pressure
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  type="button"
                  key={lvl}
                  onClick={() => setAcademicPressure(lvl)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    academicPressure === lvl
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-md'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Optional Journal Entry */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-teal-400" />
              Optional Journal Entry
            </label>
            <span className="text-xs text-slate-400 font-mono">Emotion & Sentiment Analysis</span>
          </div>
          <textarea
            rows="3"
            placeholder="Write down any thoughts, worries, or highlights from your day..."
            value={journalEntry}
            onChange={(e) => setJournalEntry(e.target.value)}
            className="w-full glass-input rounded-xl p-3.5 text-sm resize-none"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-extrabold text-base shadow-xl shadow-teal-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? 'Running ML Classification Model...' : 'Submit & Generate AI Result'}
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
