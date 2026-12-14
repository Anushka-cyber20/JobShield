import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileDown,
  KeyRound,
  Link2,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { analyzeOfferLetter } from '../services/api';
import {
  computeSessionStats,
  getAnalysisHistory,
  getLastAnalysisResult,
  saveAnalysisToHistory,
} from '../services/historyStorage';
import { downloadAnalysisPdf } from '../services/pdfReport';
import { getClassificationTheme, RISK_LEVEL_BADGES } from '../utils/classificationTheme';
import { SAMPLE_SCENARIOS } from '../utils/sampleScenarios';
import SignalBarChart from '../components/SignalBarChart';
import {
  UPLOAD_ACCEPT_ATTR,
  validateUploadFile,
} from '../utils/fileUpload';

// 4 primary quick-toggle icons matching the screenshot (representing Fake, Fee Scam, Suspicious, Genuine)
const QUICK_ICON_IDS = [
  'fake-telegram-task',
  'fake-registration-fee',
  'suspicious-portal-charge',
  'genuine-swe-intern',
];

function DetectionActivityChart({ stats }) {
  const maxVal = Math.max(
    stats.total,
    stats.fake,
    stats.suspicious,
    stats.genuine,
    stats.uncertain,
    1
  );
  const useFloatTicks = stats.total === 0;
  const ticks = useFloatTicks
    ? ['1.0', '0.8', '0.6', '0.4', '0.2', '0']
    : [
        String(maxVal),
        String(Math.round(maxVal * 0.75)),
        String(Math.round(maxVal * 0.5)),
        String(Math.round(maxVal * 0.25)),
        '0',
      ];

  const bars = [
    { label: 'Scanned', value: stats.total, color: '#D2FF28' },
    { label: 'Fake', value: stats.fake, color: '#EF4444' },
    { label: 'Suspicious', value: stats.suspicious, color: '#F59E0B' },
    { label: 'Genuine', value: stats.genuine, color: '#10B981' },
    { label: 'Uncertain', value: stats.uncertain, color: '#94A3B8' },
  ];

  return (
    <div className="flex h-48 flex-col justify-between pt-2">
      <div className="relative flex flex-1 gap-3">
        <div className="flex flex-col justify-between pb-6 text-right font-mono text-[10px] text-slate-500">
          {ticks.map((t, idx) => (
            <span key={idx}>{t}</span>
          ))}
        </div>

        <div className="relative flex flex-1 flex-col justify-end">
          <div className="pointer-events-none absolute inset-0 bottom-6 flex flex-col justify-between">
            {ticks.map((_, idx) => (
              <div key={idx} className="w-full border-b border-white/[0.06]" />
            ))}
          </div>

          <div className="relative z-10 grid h-full grid-cols-5 items-end gap-3 px-3 pb-6">
            {bars.map((bar) => {
              const heightPct = stats.total === 0 ? 0 : Math.max(7, (bar.value / maxVal) * 100);
              return (
                <div key={bar.label} className="flex h-full flex-col items-center justify-end">
                  {bar.value > 0 && (
                    <span className="mb-1 font-mono text-[11px] font-semibold text-slate-200">
                      {bar.value}
                    </span>
                  )}
                  <div
                    className="w-full max-w-[40px] rounded-t-lg transition-all duration-500"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: bar.color,
                      opacity: bar.value > 0 ? 0.92 : 0,
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-5 gap-3 px-3 text-center text-[11px] text-slate-400">
            {bars.map((bar) => (
              <span key={bar.label} className="truncate">
                {bar.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HighlightedTextPreview({ text, keywords = [] }) {
  if (!text) return null;
  const cleanKeywords = keywords.filter((k) => k && k.length >= 2);
  if (cleanKeywords.length === 0) {
    return <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-300">{text}</p>;
  }

  const escaped = cleanKeywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
      {parts.map((part, idx) => {
        const isMatch = cleanKeywords.some((k) => k.toLowerCase() === part.toLowerCase());
        return isMatch ? (
          <mark
            key={idx}
            className="rounded bg-red-500/25 px-1 py-0.5 font-medium text-red-200 ring-1 ring-red-400/40"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        );
      })}
    </p>
  );
}

export default function CommandDashboard({ selectedScenario, onHistoryChange }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [activeScenarioId, setActiveScenarioId] = useState(SAMPLE_SCENARIOS[0].id);
  const [isUsingSample, setIsUsingSample] = useState(true);
  const [text, setText] = useState(SAMPLE_SCENARIOS[0].text);
  const [companyName, setCompanyName] = useState(SAMPLE_SCENARIOS[0].companyName || '');
  const [companyWebsite, setCompanyWebsite] = useState(SAMPLE_SCENARIOS[0].companyWebsite || '');
  const [jobPortalUrl, setJobPortalUrl] = useState(SAMPLE_SCENARIOS[0].jobPortalUrl || '');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const [stats, setStats] = useState(() => computeSessionStats(getAnalysisHistory()));
  const [currentResult, setCurrentResult] = useState(() => getLastAnalysisResult());

  useEffect(() => {
    if (selectedScenario) {
      applyScenario(selectedScenario);
    }
  }, [selectedScenario]);

  const applyScenario = (sc) => {
    setActiveScenarioId(sc.id);
    setIsUsingSample(true);
    setText(sc.text);
    setCompanyName(sc.companyName || '');
    setCompanyWebsite(sc.companyWebsite || '');
    setJobPortalUrl(sc.jobPortalUrl || '');
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setError(null);
  };

  const clearForm = () => {
    setActiveScenarioId('');
    setIsUsingSample(false);
    setText('');
    setCompanyName('');
    setCompanyWebsite('');
    setJobPortalUrl('');
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setError(null);
  };

  const handleFileChange = (candidate) => {
    if (!candidate) return;
    setError(null);
    const { valid, error: validationErr } = validateUploadFile(candidate);
    if (!valid) {
      setError(validationErr);
      return;
    }
    // Clear pre-loaded sample text/metadata so the uploaded PDF/DOCX/Image is analyzed cleanly on its own
    if (isUsingSample) {
      setActiveScenarioId('');
      setIsUsingSample(false);
      setText('');
      setCompanyName('');
      setCompanyWebsite('');
      setJobPortalUrl('');
    }
    setFile(candidate);
  };

  const handleScan = async (e) => {
    e.preventDefault();
    setError(null);

    if (!file && text.trim().length < 20) {
      setError({
        message:
          'Please enter at least 20 characters of offer letter text or upload a PDF, DOCX, or Image file.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await analyzeOfferLetter({
        text: text.trim(),
        file,
        companyName: companyName.trim(),
        companyWebsite: companyWebsite.trim(),
        jobPortalUrl: jobPortalUrl.trim(),
      });

      const saved = saveAnalysisToHistory({
        analysis: response.analysis,
        meta: {
          ...response.meta,
          sourceText: text.trim() || response.meta?.extractedPreview || '',
        },
      });

      setCurrentResult(saved);
      const updatedStats = computeSessionStats(getAnalysisHistory());
      setStats(updatedStats);
      onHistoryChange?.(updatedStats.total);
    } catch (err) {
      setError({
        message: err.message || 'Analysis failed.',
        code: err.code || 'API_ERROR',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!currentResult?.analysis) return;
    const { analysis } = currentResult;
    const content = [
      `JobShield — ${analysis.classification} (${analysis.confidence}% AI Confidence | Risk: ${analysis.riskLevel})`,
      analysis.summary,
      analysis.redFlags?.length ? `\nRed Flags:\n- ${analysis.redFlags.join('\n- ')}` : '',
      analysis.recommendations?.length
        ? `\nRecommendations:\n- ${analysis.recommendations.join('\n- ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const quickScenarios = SAMPLE_SCENARIOS.filter((s) => QUICK_ICON_IDS.includes(s.id));
  const activeScenario =
    SAMPLE_SCENARIOS.find((s) => s.id === activeScenarioId) || SAMPLE_SCENARIOS[0];
  const resultTheme = currentResult?.analysis
    ? getClassificationTheme(currentResult.analysis.classification)
    : null;
  const ResultIcon = resultTheme?.icon;

  return (
    <div className="space-y-5">
      {/* Top Row: Lime Live Hero Card + Detection Activity Bar Chart */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl bg-[#D2FF28] p-6 text-[#090C0F] shadow-lime lg:col-span-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#090C0F]/80">
              <span className="h-2 w-2 rounded-full bg-[#090C0F]" />
              LIVE SHIELD · ACTIVE
            </div>

            <div className="mt-4">
              <div className="font-display text-5xl font-extrabold tracking-tight">
                {stats.total}
              </div>
              <p className="mt-1 text-sm font-semibold text-[#090C0F]/80">
                letters analyzed this session
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#090C0F]/15 pt-4">
            <div>
              <div className="font-display text-2xl font-extrabold">
                {stats.fake + stats.suspicious}
              </div>
              <p className="text-xs font-medium text-[#090C0F]/75">scams &amp; risks caught</p>
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold">{stats.genuine}</div>
              <p className="text-xs font-medium text-[#090C0F]/75">verified genuine</p>
            </div>
          </div>
        </div>

        <div className="panel-card flex flex-col justify-between p-6 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-white">Detection activity</h2>
            <span className="font-mono text-[11px] text-slate-500">
              Live classification bar chart
            </span>
          </div>
          <DetectionActivityChart stats={stats} />
        </div>
      </div>

      {/* Bottom Row: Quick Instant Scan + Explainable AI Highlights */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Bottom-Left: Quick Instant Scan */}
        <form onSubmit={handleScan} className="panel-card flex flex-col justify-between p-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-white">Quick instant scan</h2>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Choose from 20 detection sample scenarios"
                  value={activeScenarioId}
                  onChange={(e) => {
                    const found = SAMPLE_SCENARIOS.find((s) => s.id === e.target.value);
                    if (found) applyScenario(found);
                  }}
                  className="rounded-lg border border-white/[0.1] bg-[#090C0F] px-2.5 py-1 text-[11px] text-slate-200 outline-none focus:border-[#D2FF28]/60"
                >
                  <option value="">Custom input / uploaded file</option>
                  {SAMPLE_SCENARIOS.map((sc, idx) => (
                    <option key={sc.id} value={sc.id}>
                      {idx + 1}. {sc.label} [{sc.expectedClass}]
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={clearForm}
                  className="rounded-lg border border-white/[0.1] bg-[#171C24] px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-white/[0.2] hover:text-white"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* 4 Circular Quick Scenario Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {quickScenarios.map((sc) => {
                const Icon = sc.icon;
                const isActive = activeScenarioId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    title={sc.label}
                    onClick={() => applyScenario(sc)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                      isActive
                        ? 'border-[#D2FF28] bg-[#D2FF28] text-[#090C0F]'
                        : 'border-white/[0.1] bg-[#191F28] text-slate-400 hover:border-white/[0.25] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
              {activeScenarioId ? (
                <>
                  <span className="ml-1 text-xs font-medium text-slate-300">
                    {activeScenario.label}
                  </span>
                  <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    Sample ({activeScenario.expectedClass})
                  </span>
                </>
              ) : (
                <span className="ml-1 text-xs font-medium text-[#D2FF28]">
                  {file ? `Scanning uploaded file: ${file.name}` : 'Custom input mode'}
                </span>
              )}
            </div>

            {/* Offer Letter Textarea */}
            <textarea
              rows={4}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setIsUsingSample(false);
              }}
              placeholder={
                file
                  ? `Optional: add extra context for "${file.name}", or click Scan to analyze the uploaded file directly.`
                  : 'Paste offer letter or recruitment message here...'
              }
              className="mt-4 w-full rounded-xl border border-white/[0.1] bg-[#090C0F] p-3.5 text-sm leading-relaxed text-slate-100 placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
            />

            {/* Company Name, Company Website, and Job Portal URL */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company name (optional)"
                className="rounded-xl border border-white/[0.08] bg-[#090C0F] px-3 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-[#D2FF28]/50"
              />
              <input
                type="text"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
                placeholder="Company website (optional)"
                className="rounded-xl border border-white/[0.08] bg-[#090C0F] px-3 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-[#D2FF28]/50"
              />
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#D2FF28]/80" />
                <input
                  type="url"
                  value={jobPortalUrl}
                  onChange={(e) => setJobPortalUrl(e.target.value)}
                  placeholder="Job portal URL (optional)"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#090C0F] py-2 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-[#D2FF28]/50"
                />
              </div>
            </div>

            {/* File Upload Row */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept={UPLOAD_ACCEPT_ATTR}
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D2FF28]/35 bg-[#D2FF28]/10 px-3.5 py-2 text-xs font-semibold text-[#D2FF28] transition hover:bg-[#D2FF28]/20"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload PDF, DOCX, or Image
              </button>

              {!file ? (
                <span className="text-xs text-slate-400">
                  No file chosen: the text above will be scanned.
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
                  {file.name}
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              )}
            </div>

            {error && (
              <div
                className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                  error.code === 'GROQ_API_KEY_MISSING' || error.code === 'GROQ_AUTH_ERROR'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    : 'border-red-500/40 bg-red-500/10 text-red-200'
                }`}
              >
                {error.code === 'GROQ_API_KEY_MISSING' || error.code === 'GROQ_AUTH_ERROR' ? (
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                )}
                <span>{error.message}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-lime mt-5 w-full py-3 text-sm font-bold"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Scanning with Groq AI...
              </>
            ) : (
              'Scan'
            )}
          </button>
        </form>

        {/* Bottom-Right: Explainable AI Highlights + Signal Chart */}
        <div className="panel-card flex flex-col justify-between p-6 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-white">
                Explainable AI highlights
              </h2>
              {currentResult?.analysis && (
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${resultTheme.badgeClass}`}
                  >
                    <ResultIcon className="h-3.5 w-3.5" />
                    {currentResult.analysis.classification}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-300">
                    {currentResult.analysis.confidence}%
                  </span>
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#D2FF28]" />
                <p className="mt-3 text-sm font-medium text-slate-200">
                  Evaluating fraud signals &amp; portal metadata...
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Checking payment demands, domain cues, and offer consistency
                </p>
              </div>
            ) : !currentResult?.analysis ? (
              <div className="mt-3 space-y-5">
                <p className="text-xs text-slate-400">
                  Run a scan to see the risky phrases, red flags, and AI confidence highlighted.
                </p>
                <div className="rounded-xl border border-white/[0.06] bg-[#0B0E11] p-4">
                  <SignalBarChart
                    title="20 Ready Test Scenarios Coverage"
                    subtitle="By detection category"
                    items={[
                      {
                        label: 'Fake Scam Samples',
                        value: SAMPLE_SCENARIOS.filter((s) => s.expectedClass === 'Fake').length,
                        color: '#EF4444',
                      },
                      {
                        label: 'Suspicious Samples',
                        value: SAMPLE_SCENARIOS.filter((s) => s.expectedClass === 'Suspicious')
                          .length,
                        color: '#F59E0B',
                      },
                      {
                        label: 'Genuine Offer Samples',
                        value: SAMPLE_SCENARIOS.filter((s) => s.expectedClass === 'Genuine').length,
                        color: '#10B981',
                      },
                      {
                        label: 'Uncertain / Incomplete Samples',
                        value: SAMPLE_SCENARIOS.filter((s) => s.expectedClass === 'Uncertain')
                          .length,
                        color: '#94A3B8',
                      },
                    ]}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3.5">
                <div className="rounded-xl border border-white/[0.07] bg-[#0B0E11] p-3.5">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      AI Assessment Summary
                    </span>
                    <div className="flex items-center gap-2">
                      {currentResult.meta?.jobPortalUrl && (
                        <span className="inline-flex max-w-[180px] items-center gap-1 truncate rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                          <Link2 className="h-3 w-3 shrink-0 text-[#D2FF28]" />
                          {currentResult.meta.jobPortalUrl}
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          RISK_LEVEL_BADGES[currentResult.analysis.riskLevel] ||
                          RISK_LEVEL_BADGES.Medium
                        }`}
                      >
                        Risk: {currentResult.analysis.riskLevel}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-200">
                    {currentResult.analysis.summary}
                  </p>
                </div>

                {/* Signal Breakdown Bar Chart */}
                <div className="rounded-xl border border-white/[0.07] bg-[#0B0E11] p-3.5">
                  <SignalBarChart
                    title="Signal Breakdown"
                    subtitle={`Confidence: ${currentResult.analysis.confidence}%`}
                    items={[
                      {
                        label: 'Red Flags Detected',
                        value: currentResult.analysis.redFlags?.length || 0,
                        color: '#EF4444',
                      },
                      {
                        label: 'Positive Signals',
                        value: currentResult.analysis.positiveSignals?.length || 0,
                        color: '#10B981',
                      },
                      {
                        label: 'Suspicious Keywords',
                        value: currentResult.analysis.suspiciousKeywords?.length || 0,
                        color: '#F59E0B',
                      },
                    ]}
                  />
                </div>

                {currentResult.meta?.sourceText && (
                  <div className="max-h-24 overflow-y-auto rounded-xl border border-white/[0.06] bg-[#090C0F] p-3">
                    <HighlightedTextPreview
                      text={currentResult.meta.sourceText}
                      keywords={currentResult.analysis.suspiciousKeywords}
                    />
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-red-500/20 bg-red-500/[0.05] p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-red-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Red Flags ({currentResult.analysis.redFlags?.length || 0})
                    </div>
                    {currentResult.analysis.redFlags?.length ? (
                      <ul className="space-y-1 text-[11px] text-slate-300">
                        {currentResult.analysis.redFlags.slice(0, 2).map((f, i) => (
                          <li key={i} className="line-clamp-2">
                            • {f}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[11px] text-slate-500">None flagged.</p>
                    )}
                  </div>

                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Positive Signals ({currentResult.analysis.positiveSignals?.length || 0})
                    </div>
                    {currentResult.analysis.positiveSignals?.length ? (
                      <ul className="space-y-1 text-[11px] text-slate-300">
                        {currentResult.analysis.positiveSignals.slice(0, 2).map((s, i) => (
                          <li key={i} className="line-clamp-2">
                            • {s}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[11px] text-slate-500">No strong markers.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {currentResult?.analysis && !loading && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() =>
                  navigate(`/results/${currentResult.id}`, { state: { record: currentResult } })
                }
                className="btn-dark px-3 py-1.5 text-xs"
              >
                Open Full Report
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-dark px-3 py-1.5 text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadAnalysisPdf(currentResult)}
                  className="btn-lime px-3 py-1.5 text-xs"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  PDF Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
