import React, { useEffect, useState } from 'react';
import { Database, Brain, BarChart3, Info, Table, ShieldCheck, Sparkles, RefreshCw, FileText, CheckCircle2 } from 'lucide-react';

export default function DatasetInfo() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchInfo = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/dataset/info');
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to fetch dataset info');
      setInfo(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfo();
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center space-y-4">
        <RefreshCw className="w-8 h-8 text-teal-400 animate-spin mx-auto" />
        <p className="text-slate-400 text-sm">Loading dataset statistics and AI model parameters...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <Info className="w-8 h-8 text-rose-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">Dataset Info Load Error</h3>
        <p className="text-xs text-rose-300">{error}</p>
        <button onClick={fetchInfo} className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
          Retry
        </button>
      </div>
    );
  }

  const { total_rows, total_columns, ml_info, column_descriptions = [], samples = [] } = info || {};

  const filteredSamples = samples.filter((row) => {
    if (!searchQuery) return true;
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-10">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
          <Database className="w-4 h-4 text-cyan-400" /> Dataset & AI Classification Architecture
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Student Mental Health Dataset & AI Details</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Comprehensive breakdown of the student depression survey dataset, RandomForest ML classification metrics, and feature importance rankings.
        </p>
      </div>

      {/* AI Model Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Brain className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Model Architecture</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-teal-300 font-semibold">{ml_info?.model_type}</strong> fit with {ml_info?.n_estimators} estimators and max depth {ml_info?.max_depth} using Scikit-Learn.
          </p>
          <div className="pt-2 text-[11px] text-slate-400 font-mono flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-400" /> Scaled via StandardScaler
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Model Accuracy</h3>
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Depression Risk Accuracy</span>
              <span className="font-bold text-emerald-400">{ml_info?.depression_accuracy}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Anxiety Risk Accuracy</span>
              <span className="font-bold text-emerald-400">{ml_info?.anxiety_accuracy}</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 pt-1">Evaluated on a 20% test split with stratification.</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Dataset Summary</h3>
          <div className="flex items-center space-x-4 pt-1">
            <div>
              <span className="text-2xl font-bold text-white">{total_rows}</span>
              <span className="block text-[11px] text-slate-400 font-mono uppercase">Total Rows</span>
            </div>
            <div className="h-8 w-px bg-slate-800"></div>
            <div>
              <span className="text-2xl font-bold text-cyan-400">{total_columns}</span>
              <span className="block text-[11px] text-slate-400 font-mono uppercase">Features/Cols</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400">Compiled from student survey DASS scale dataset.</p>
        </div>
      </div>

      {/* Feature Importance Section */}
      {ml_info?.feature_importances && ml_info.feature_importances.length > 0 && (
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-400" /> RandomForest Feature Importance Rankings
              </h3>
              <p className="text-xs text-slate-400 mt-1">Relative weight of each assessment parameter in predicting student mental health risk.</p>
            </div>
            <span className="px-3 py-1 bg-teal-500/10 text-teal-300 text-xs font-mono rounded-full border border-teal-500/30">
              Scikit-Learn ML
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ml_info.feature_importances.map((item) => (
              <div key={item.feature} className="bg-slate-900/70 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-white capitalize">{item.feature.replace('_', ' ')}</span>
                  <span className="text-teal-400 font-mono">{item.importance}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-teal-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.importance * 3.5}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Column Description Dictionary */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden space-y-4 p-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" /> Dataset Feature Dictionary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {column_descriptions.map((col) => (
            <div key={col.name} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-teal-300">{col.name}</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 font-mono">{col.type}</span>
              </div>
              <p className="text-xs text-slate-400">{col.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Live Dataset Table Preview */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Table className="w-5 h-5 text-teal-400" /> Live Dataset Rows Preview (`student_depression.csv`)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Showing first 30 sample rows used for training the Random Forest classification model.</p>
          </div>
          <input
            type="text"
            placeholder="Search dataset rows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-input rounded-xl px-3.5 py-1.5 text-xs w-full sm:w-64"
          />
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-900 text-slate-300 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Gender</th>
                <th className="p-3">Age</th>
                <th className="p-3">Acad. Press</th>
                <th className="p-3">Study Hrs</th>
                <th className="p-3">Sleep Hrs</th>
                <th className="p-3">Stress</th>
                <th className="p-3">Activity</th>
                <th className="p-3">Appetite</th>
                <th className="p-3">Social</th>
                <th className="p-3">Fin. Stress</th>
                <th className="p-3 text-emerald-400">Dep. Risk</th>
                <th className="p-3 text-cyan-400">Anx. Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-mono text-[11px]">
              {filteredSamples.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 text-slate-400">{idx + 1}</td>
                  <td className="p-3">{row.gender === 1 ? 'Male' : 'Female'}</td>
                  <td className="p-3">{row.age}</td>
                  <td className="p-3">{row.academic_pressure}</td>
                  <td className="p-3">{row.study_hours}</td>
                  <td className="p-3 text-indigo-300 font-bold">{row.sleep_duration}</td>
                  <td className="p-3 text-amber-400 font-bold">{row.stress_level}</td>
                  <td className="p-3">{row.physical_activity}</td>
                  <td className="p-3">{row.appetite}</td>
                  <td className="p-3">{row.social_interaction}</td>
                  <td className="p-3">{row.financial_stress}</td>
                  <td className="p-3 text-emerald-400 font-bold">{row.depression_risk === 0 ? 'Low' : row.depression_risk === 1 ? 'Med' : 'High'}</td>
                  <td className="p-3 text-cyan-400 font-bold">{row.anxiety_risk === 0 ? 'Low' : row.anxiety_risk === 1 ? 'Med' : 'High'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
