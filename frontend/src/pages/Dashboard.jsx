import React, { useEffect, useState } from 'react';
import { LayoutDashboard, TrendingUp, Calendar, HeartPulse, Moon, Sparkles, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard({ user, onTakeAssessment }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/dashboard?user_id=${user?.user_id || 1}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to load dashboard data');
      setDashboardData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center space-y-4">
        <RefreshCw className="w-8 h-8 text-teal-400 animate-spin mx-auto" />
        <p className="text-slate-400 text-sm">Fetching analytics and historical stress trends...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">Dashboard Loading Error</h3>
        <p className="text-xs text-rose-300">{error}</p>
        <button onClick={fetchDashboard} className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
          Retry
        </button>
      </div>
    );
  }

  const { history = [], summary = {}, recommendations = [] } = dashboardData || {};

  // Chart Data preparation
  const labels = history.map((item) => item.assessment_date.slice(5)); // MM-DD
  const stressValues = history.map((item) => item.stress_percent);
  const sleepValues = history.map((item) => item.sleep_duration);

  const lineChartData = {
    labels,
    datasets: [
      {
        label: 'Stress Level (%)',
        data: stressValues,
        borderColor: '#14b8a6',
        backgroundColor: 'rgba(20, 184, 166, 0.15)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#2dd4bf',
        pointRadius: 5,
      },
    ],
  };

  const barChartData = {
    labels,
    datasets: [
      {
        label: 'Sleep Hours',
        data: sleepValues,
        backgroundColor: 'rgba(99, 102, 241, 0.65)',
        borderColor: '#6366f1',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#2dd4bf',
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#94a3b8', font: { size: 11 } },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#94a3b8', font: { size: 11 } },
      },
    },
  };

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-8">
      {/* Dashboard Title & Top CTA */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" /> Student Analytics Dashboard
          </div>
          <h1 className="text-3xl font-extrabold text-white mt-1">Mood & Stress History</h1>
        </div>

        <button
          onClick={onTakeAssessment}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-teal-500/20 cursor-pointer flex items-center gap-2"
        >
          <HeartPulse className="w-4 h-4" /> Log Today's Assessment
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-xs text-slate-400 font-medium flex items-center justify-between">
            Current Stress <TrendingUp className="w-4 h-4 text-amber-400" />
          </span>
          <div className="text-2xl font-bold text-amber-400">
            {summary.current_stress_percent}%
          </div>
          <span className="text-[11px] text-slate-400">Latest evaluation</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-xs text-slate-400 font-medium flex items-center justify-between">
            Depression Risk <Sparkles className="w-4 h-4 text-emerald-400" />
          </span>
          <div className="text-2xl font-bold text-emerald-400">
            {summary.current_depression_risk}
          </div>
          <span className="text-[11px] text-slate-400">ML RandomForest Output</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-xs text-slate-400 font-medium flex items-center justify-between">
            Avg Sleep Hours <Moon className="w-4 h-4 text-indigo-400" />
          </span>
          <div className="text-2xl font-bold text-indigo-300">
            {summary.avg_sleep_hours} hrs
          </div>
          <span className="text-[11px] text-slate-400">Historical average</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <span className="text-xs text-slate-400 font-medium flex items-center justify-between">
            Total Check-ins <Calendar className="w-4 h-4 text-teal-400" />
          </span>
          <div className="text-2xl font-bold text-teal-300">
            {summary.total_assessments}
          </div>
          <span className="text-[11px] text-slate-400">Assessments logged</span>
        </div>
      </div>

      {/* Chart.js Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stress Graph */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-400" /> Stress History Trend (%)
            </h3>
            <span className="text-xs text-slate-400 font-mono">Chart.js</span>
          </div>
          <div className="h-64 relative">
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>

        {/* Sleep Hours Graph */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Moon className="w-4 h-4 text-indigo-400" /> Sleep Hours History
            </h3>
            <span className="text-xs text-slate-400 font-mono">Chart.js</span>
          </div>
          <div className="h-64 relative">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Past Predictions Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" /> Historical Assessment Log
          </h3>
          <span className="text-xs text-slate-400">Recent {history.length} Entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <th className="p-4">Date</th>
                <th className="p-4">Stress (%)</th>
                <th className="p-4">Depression Risk</th>
                <th className="p-4">Anxiety Risk</th>
                <th className="p-4">Sleep</th>
                <th className="p-4">Journal Mood</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {history.slice().reverse().map((row) => (
                <tr key={row.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-mono text-slate-400">{row.assessment_date}</td>
                  <td className="p-4 font-bold text-amber-400">{row.stress_percent}%</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                      row.depression_risk === 'Low' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300'
                    }`}>
                      {row.depression_risk}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                      row.anxiety_risk === 'Low' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300'
                    }`}>
                      {row.anxiety_risk}
                    </span>
                  </td>
                  <td className="p-4 text-indigo-300 font-semibold">{row.sleep_duration} hrs</td>
                  <td className="p-4 font-medium text-slate-300">{row.journal_sentiment || 'Neutral'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
