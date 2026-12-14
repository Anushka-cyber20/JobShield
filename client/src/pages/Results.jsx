import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Tag,
  FileDown,
  Copy,
  Check,
  RotateCcw,
  Info,
  Building2,
  Globe,
  Link2,
  Calendar,
  FileText,
} from 'lucide-react';
import ConfidenceMeter from '../components/ConfidenceMeter';
import SignalBarChart from '../components/SignalBarChart';
import { getAnalysisById } from '../services/historyStorage';
import { downloadAnalysisPdf } from '../services/pdfReport';
import { getClassificationTheme, RISK_LEVEL_BADGES } from '../utils/classificationTheme';

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [copied, setCopied] = useState(false);

  const record = location.state?.record || getAnalysisById(id);

  if (!record || !record.analysis) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <div className="panel-card p-10">
          <h1 className="font-display text-2xl font-bold text-white">No Analysis Result Found</h1>
          <p className="mt-2 text-sm text-slate-400">
            Run a new offer letter scan or select a past scan from your browser history.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/analyze" className="btn-lime text-sm font-bold">
              Analyze Offer Letter
            </Link>
            <Link to="/dashboard" className="btn-dark text-sm">
              View History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { analysis, meta = {} } = record;
  const theme = getClassificationTheme(analysis.classification);
  const ClassIcon = theme.icon;

  const retryRoute =
    meta.scanKind === 'listing'
      ? '/listing-scanner'
      : meta.scanKind === 'url'
        ? '/url-inspector'
        : '/analyze';
  const retryLabel =
    meta.scanKind === 'listing'
      ? 'Scan Another Listing'
      : meta.scanKind === 'url'
        ? 'Inspect Another URL'
        : 'Analyze Another Letter';
  const scanKindLabel =
    meta.scanKind === 'listing'
      ? 'Listing Scanner Report'
      : meta.scanKind === 'url'
        ? 'URL Inspector Report'
        : 'Fraud Assessment Report';

  const handleCopy = async () => {
    const formatted = [
      `JobShield — Recruitment Fraud Risk Report`,
      `Classification: ${analysis.classification}`,
      `AI Confidence: ${analysis.confidence}% (Textual Risk Assessment — Not Verified Authenticity)`,
      `Risk Level: ${analysis.riskLevel}`,
      meta.companyName ? `Company: ${meta.companyName}` : null,
      meta.jobPortalUrl ? `Job Portal URL: ${meta.jobPortalUrl}` : null,
      '',
      `Summary:\n${analysis.summary}`,
      '',
      `Red Flags:\n${analysis.redFlags?.length ? analysis.redFlags.map((x) => `- ${x}`).join('\n') : 'None'}`,
      '',
      `Positive Signals:\n${analysis.positiveSignals?.length ? analysis.positiveSignals.map((x) => `- ${x}`).join('\n') : 'None'}`,
      '',
      `Recommendations:\n${analysis.recommendations?.length ? analysis.recommendations.map((x) => `- ${x}`).join('\n') : 'None'}`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#D2FF28]">
            JobShield · {scanKindLabel}
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Analysis Results
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(retryRoute)}
            className="btn-dark text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {retryLabel}
          </button>
          <button type="button" onClick={handleCopy} className="btn-dark text-xs">
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Results
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => downloadAnalysisPdf(record)}
            className="btn-lime px-4 py-2 text-xs font-bold"
          >
            <FileDown className="h-3.5 w-3.5" />
            Download Report as PDF
          </button>
        </div>
      </div>

      {/* Hero Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`panel-card ${theme.borderSoft} p-6 sm:p-8`}
      >
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center lg:col-span-3">
            <ConfidenceMeter
              confidence={analysis.confidence}
              ringStroke={theme.ringStroke}
              ringTrack={theme.ringTrack}
            />
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold ${theme.badgeClass}`}
              >
                <ClassIcon className="h-4 w-4" />
                {analysis.classification}
              </span>

              <span
                className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${
                  RISK_LEVEL_BADGES[analysis.riskLevel] || RISK_LEVEL_BADGES.Medium
                }`}
              >
                Risk Level: {analysis.riskLevel}
              </span>

              {meta.model && (
                <span className="rounded-full border border-white/10 bg-[#090C0F] px-3 py-1 font-mono text-[11px] text-slate-400">
                  {meta.model}
                </span>
              )}
            </div>

            <p className={`text-sm font-medium ${theme.textClass}`}>{theme.tagline}</p>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                AI Analysis Summary
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{analysis.summary}</p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 text-xs text-slate-400">
              {meta.companyName && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#090C0F] px-2.5 py-1">
                  <Building2 className="h-3.5 w-3.5 text-[#D2FF28]" />
                  {meta.companyName}
                </span>
              )}
              {meta.companyWebsite && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#090C0F] px-2.5 py-1">
                  <Globe className="h-3.5 w-3.5 text-[#D2FF28]" />
                  {meta.companyWebsite}
                </span>
              )}
              {meta.jobPortalUrl && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#090C0F] px-2.5 py-1">
                  <Link2 className="h-3.5 w-3.5 text-[#D2FF28]" />
                  {meta.jobPortalUrl}
                </span>
              )}
              {meta.fileName && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#090C0F] px-2.5 py-1">
                  <FileText className="h-3.5 w-3.5 text-sky-400" />
                  {meta.fileName}
                </span>
              )}
              {meta.analyzedAt && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#090C0F] px-2.5 py-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {new Date(meta.analyzedAt).toLocaleString()}
                </span>
              )}
            </div>
          </div>

          {/* Signal & Confidence Bar Chart */}
          <div className="rounded-xl border border-white/[0.08] bg-[#090C0F] p-4 lg:col-span-4">
            <SignalBarChart
              title="Signal & Risk Chart"
              subtitle="Extracted counts"
              items={[
                {
                  label: 'AI Confidence',
                  value: analysis.confidence,
                  maxOverride: 100,
                  displayValue: `${analysis.confidence}%`,
                  color: theme.ringStroke,
                },
                {
                  label: 'Red Flags',
                  value: analysis.redFlags?.length || 0,
                  color: '#EF4444',
                },
                {
                  label: 'Positive Signals',
                  value: analysis.positiveSignals?.length || 0,
                  color: '#10B981',
                },
                {
                  label: 'Suspicious Keywords',
                  value: analysis.suspiciousKeywords?.length || 0,
                  color: '#F59E0B',
                },
              ]}
            />
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#090C0F] p-3.5 text-xs text-slate-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D2FF28]" />
          <span>
            <strong className="text-slate-200">AI Confidence vs. Verified Authenticity:</strong> The{' '}
            {analysis.confidence}% confidence score reflects the language model&apos;s textual risk
            certainty—not a calibrated statistical probability or external corporate verification.
          </span>
        </div>
      </motion.div>

      {/* Detail Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel-card p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">Red Flags Detected</h3>
              <p className="text-xs text-slate-400">
                {analysis.redFlags?.length || 0} warning indicators found
              </p>
            </div>
          </div>
          {analysis.redFlags?.length ? (
            <ul className="mt-4 space-y-2.5">
              {analysis.redFlags.map((flag, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3 text-xs leading-relaxed text-slate-200"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#090C0F] p-4 text-xs text-slate-400">
              No significant fraud red flags were detected.
            </p>
          )}
        </div>

        <div className="panel-card p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">Positive Signals</h3>
              <p className="text-xs text-slate-400">
                {analysis.positiveSignals?.length || 0} legitimacy indicators observed
              </p>
            </div>
          </div>
          {analysis.positiveSignals?.length ? (
            <ul className="mt-4 space-y-2.5">
              {analysis.positiveSignals.map((sig, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3 text-xs leading-relaxed text-slate-200"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{sig}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#090C0F] p-4 text-xs text-slate-400">
              No strong positive verification markers were identified.
            </p>
          )}
        </div>

        <div className="panel-card p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D2FF28]/15 text-[#D2FF28]">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">Recommendations</h3>
              <p className="text-xs text-slate-400">Actionable verification steps</p>
            </div>
          </div>
          {analysis.recommendations?.length ? (
            <ul className="mt-4 space-y-2.5">
              {analysis.recommendations.map((rec, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#090C0F] p-3 text-xs leading-relaxed text-slate-200"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D2FF28]/20 font-mono text-[10px] font-bold text-[#D2FF28]">
                    {i + 1}
                  </span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-slate-400">No specific recommendations returned.</p>
          )}
        </div>

        <div className="panel-card p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Detected Suspicious Keywords
              </h3>
              <p className="text-xs text-slate-400">Phrases that elevated fraud risk</p>
            </div>
          </div>
          {analysis.suspiciousKeywords?.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {analysis.suspiciousKeywords.map((kw, i) => (
                <span
                  key={i}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-medium text-amber-200"
                >
                  {kw}
                </span>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#090C0F] p-4 text-xs text-slate-400">
              No suspicious keywords or scam trigger phrases were flagged.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
