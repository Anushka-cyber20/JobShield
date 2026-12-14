import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Trash2,
  ExternalLink,
  Plus,
  Search,
  DatabaseZap,
  Link2,
} from 'lucide-react';
import {
  clearAnalysisHistory,
  computeSessionStats,
  deleteHistoryItem,
  getAnalysisHistory,
} from '../services/historyStorage';
import { getClassificationTheme } from '../utils/classificationTheme';
import SignalBarChart from '../components/SignalBarChart';

export default function Dashboard({ onHistoryChange }) {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('All');

  useEffect(() => {
    setHistory(getAnalysisHistory());
  }, []);

  const stats = computeSessionStats(history);

  const riskCounts = history.reduce(
    (acc, item) => {
      const r = item?.analysis?.riskLevel;
      if (r === 'High') acc.high += 1;
      else if (r === 'Medium') acc.medium += 1;
      else if (r === 'Low') acc.low += 1;
      return acc;
    },
    { high: 0, medium: 0, low: 0 }
  );

  const avgConfidence = history.length
    ? Math.round(
        history.reduce((sum, item) => sum + (Number(item?.analysis?.confidence) || 0), 0) /
          history.length
      )
    : 0;

  const filteredHistory = history.filter((item) => {
    const cls = item?.analysis?.classification || '';
    const matchesClass = filterClass === 'All' || cls === filterClass;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesClass;
    const company = (item?.meta?.companyName || '').toLowerCase();
    const portal = (item?.meta?.jobPortalUrl || '').toLowerCase();
    const fileName = (item?.meta?.fileName || '').toLowerCase();
    const summary = (item?.analysis?.summary || '').toLowerCase();
    return (
      matchesClass &&
      (company.includes(q) || portal.includes(q) || fileName.includes(q) || summary.includes(q))
    );
  });

  const handleDelete = (id) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
    onHistoryChange?.(updated.length);
  };

  const handleClearAll = () => {
    const updated = clearAnalysisHistory();
    setHistory(updated);
    onHistoryChange?.(0);
  };

  const statCards = [
    {
      label: 'Total Analyzed',
      value: stats.total,
      icon: FileText,
      accent: 'text-[#D2FF28]',
      bg: 'bg-[#D2FF28]/15',
    },
    {
      label: 'Genuine Letters',
      value: stats.genuine,
      icon: ShieldCheck,
      accent: 'text-emerald-300',
      bg: 'bg-emerald-500/15',
    },
    {
      label: 'Fake Letters',
      value: stats.fake,
      icon: ShieldAlert,
      accent: 'text-red-300',
      bg: 'bg-red-500/15',
    },
    {
      label: 'Suspicious Letters',
      value: stats.suspicious,
      icon: AlertTriangle,
      accent: 'text-amber-300',
      bg: 'bg-amber-500/15',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#D2FF28]">
            <DatabaseZap className="h-3.5 w-3.5" />
            JobShield · Browser LocalStorage History
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Scan History &amp; Analytics
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            All metrics and past scans are stored locally in your browser—zero database used.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="btn-dark border-red-500/30 text-xs text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </button>
          )}
          <Link to="/analyze" className="btn-lime px-4 py-2 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" />
            New Analysis
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="panel-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {card.label}
                </span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.bg}`}>
                  <Icon className={`h-4 w-4 ${card.accent}`} />
                </div>
              </div>
              <p className={`mt-2.5 font-display text-3xl font-extrabold ${card.accent}`}>
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel-card p-6">
          <SignalBarChart
            title="Classification Distribution"
            subtitle={`${stats.total} total scans`}
            items={[
              { label: 'Genuine', value: stats.genuine, color: '#10B981' },
              { label: 'Fake', value: stats.fake, color: '#EF4444' },
              { label: 'Suspicious', value: stats.suspicious, color: '#F59E0B' },
              { label: 'Uncertain', value: stats.uncertain, color: '#94A3B8' },
            ]}
          />
        </div>

        <div className="panel-card p-6">
          <SignalBarChart
            title="Risk Level & Confidence Overview"
            subtitle={`Avg AI Confidence: ${avgConfidence}%`}
            items={[
              { label: 'High Risk', value: riskCounts.high, color: '#EF4444' },
              { label: 'Medium Risk', value: riskCounts.medium, color: '#F59E0B' },
              { label: 'Low Risk', value: riskCounts.low, color: '#10B981' },
              {
                label: 'Average AI Confidence',
                value: avgConfidence,
                maxOverride: 100,
                displayValue: `${avgConfidence}%`,
                color: '#D2FF28',
              },
            ]}
          />
        </div>
      </div>

      {/* History List */}
      <div className="panel-card p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-base font-bold text-white">Recent Analysis History</h2>
            <p className="text-xs text-slate-400">
              {stats.uncertain > 0
                ? `${filteredHistory.length} shown (${stats.uncertain} Uncertain)`
                : `${filteredHistory.length} records stored in this browser`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search company, URL, summary..."
                className="rounded-xl border border-white/[0.1] bg-[#090C0F] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-[#D2FF28]/50"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', 'Genuine', 'Fake', 'Suspicious', 'Uncertain'].map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setFilterClass(cls)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    filterClass === cls
                      ? 'bg-[#D2FF28] font-semibold text-[#090C0F]'
                      : 'bg-white/[0.05] text-slate-400 hover:bg-white/[0.1] hover:text-white'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-14 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-600" />
            <h3 className="mt-3 font-display text-base font-semibold text-slate-200">
              {history.length === 0 ? 'No offer letters analyzed yet' : 'No matching records'}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {history.length === 0
                ? 'Run a quick scan on the Dashboard or Verifier page to populate browser history.'
                : 'Try adjusting your search or filter.'}
            </p>
            {history.length === 0 && (
              <Link to="/analyze" className="btn-lime mt-5 text-xs font-bold">
                Analyze an Offer Letter
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filteredHistory.map((item) => {
              const theme = getClassificationTheme(item.analysis?.classification);
              const Icon = theme.icon;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#090C0F] p-4 transition hover:border-white/[0.18] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${theme.badgeClass}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.analysis?.classification}
                      </span>
                      <span className="font-mono text-xs text-slate-300">
                        {item.analysis?.confidence}% confidence
                      </span>
                      <span className="text-xs text-slate-600">•</span>
                      <span className="text-xs font-medium text-slate-200">
                        {item.meta?.companyName || item.meta?.fileName || 'Pasted Offer Letter'}
                      </span>
                      {item.meta?.scanKind && (
                        <span className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                          {item.meta.scanKind}
                        </span>
                      )}
                      {item.meta?.inputType && (
                        <span className="rounded bg-[#D2FF28]/10 px-2 py-0.5 font-mono text-[10px] uppercase text-[#D2FF28]">
                          {item.meta.inputType}
                        </span>
                      )}
                      {item.meta?.jobPortalUrl && (
                        <span className="inline-flex max-w-[220px] items-center gap-1 truncate rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                          <Link2 className="h-3 w-3 shrink-0 text-[#D2FF28]" />
                          {item.meta.jobPortalUrl}
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {item.analysis?.summary}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.meta?.analyzedAt
                        ? new Date(item.meta.analyzedAt).toLocaleString()
                        : 'Recent'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/results/${item.id}`, { state: { record: item } })}
                      className="btn-dark px-3 py-1.5 text-xs"
                    >
                      View Report
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete history item"
                      className="rounded-xl border border-white/[0.08] bg-[#141920] p-2 text-slate-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
