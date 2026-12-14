import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileDown,
  Lightbulb,
  Link2,
  Tag,
} from 'lucide-react';
import ConfidenceMeter from './ConfidenceMeter';
import SignalBarChart from './SignalBarChart';
import { downloadAnalysisPdf } from '../services/pdfReport';
import { getClassificationTheme, RISK_LEVEL_BADGES } from '../utils/classificationTheme';

function HighlightedText({ text, keywords = [] }) {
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

export default function AnalysisResultPanel({ record }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  if (!record?.analysis) return null;

  const { analysis, meta = {} } = record;
  const theme = getClassificationTheme(analysis.classification);
  const ClassIcon = theme.icon;

  const handleCopy = async () => {
    const content = [
      `JobShield — ${analysis.classification} (${analysis.confidence}% AI Confidence | Risk: ${analysis.riskLevel})`,
      meta.companyName ? `Company / Target: ${meta.companyName}` : null,
      meta.jobPortalUrl ? `URL: ${meta.jobPortalUrl}` : null,
      '',
      analysis.summary,
      analysis.redFlags?.length ? `\nRed Flags:\n- ${analysis.redFlags.join('\n- ')}` : '',
      analysis.positiveSignals?.length
        ? `\nPositive Signals:\n- ${analysis.positiveSignals.join('\n- ')}`
        : '',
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

  return (
    <div className={`panel-card ${theme.borderSoft} space-y-5 p-6`}>
      {/* Header Row */}
      <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <ConfidenceMeter
            confidence={analysis.confidence}
            ringStroke={theme.ringStroke}
            ringTrack={theme.ringTrack}
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${theme.badgeClass}`}
              >
                <ClassIcon className="h-3.5 w-3.5" />
                {analysis.classification}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  RISK_LEVEL_BADGES[analysis.riskLevel] || RISK_LEVEL_BADGES.Medium
                }`}
              >
                Risk: {analysis.riskLevel}
              </span>
              {meta.inputType && (
                <span className="rounded-full border border-white/10 bg-[#090C0F] px-2.5 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                  {meta.inputType}
                </span>
              )}
              {meta.model && (
                <span className="rounded-full border border-white/10 bg-[#090C0F] px-2.5 py-0.5 font-mono text-[10px] text-slate-400">
                  {meta.model}
                </span>
              )}
            </div>
            <p className={`text-xs font-medium ${theme.textClass}`}>{theme.tagline}</p>
            {meta.jobPortalUrl && (
              <div className="inline-flex max-w-md items-center gap-1.5 truncate rounded-lg bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                <Link2 className="h-3 w-3 shrink-0 text-[#D2FF28]" />
                <span className="truncate">{meta.jobPortalUrl}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(`/results/${record.id}`, { state: { record } })}
            className="btn-dark px-3 py-2 text-xs"
          >
            Full Report
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={handleCopy} className="btn-dark px-3 py-2 text-xs">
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
            onClick={() => downloadAnalysisPdf(record)}
            className="btn-lime px-3.5 py-2 text-xs font-bold"
          >
            <FileDown className="h-3.5 w-3.5" />
            PDF Report
          </button>
        </div>
      </div>

      {/* Summary + Chart */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-white/[0.07] bg-[#0B0E11] p-4 lg:col-span-7">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            AI Assessment Summary
          </div>
          <p className="text-xs leading-relaxed text-slate-200">{analysis.summary}</p>

          {meta.sourceText && (
            <div className="mt-3 border-t border-white/[0.06] pt-3">
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Extracted / Analyzed Content Preview
              </div>
              <div className="max-h-28 overflow-y-auto rounded-lg bg-[#090C0F] p-2.5">
                <HighlightedText text={meta.sourceText} keywords={analysis.suspiciousKeywords} />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#0B0E11] p-4 lg:col-span-5">
          <SignalBarChart
            title="Signal Breakdown"
            subtitle={`Confidence: ${analysis.confidence}%`}
            items={[
              {
                label: 'Red Flags Detected',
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

      {/* Red Flags + Positive Signals */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-red-500/20 bg-red-500/[0.04] p-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-red-300">
            <AlertTriangle className="h-4 w-4" />
            Red Flags ({analysis.redFlags?.length || 0})
          </div>
          {analysis.redFlags?.length ? (
            <ul className="space-y-1.5 text-xs leading-relaxed text-slate-200">
              {analysis.redFlags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">No major red flags detected.</p>
          )}
        </div>

        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Positive Signals ({analysis.positiveSignals?.length || 0})
          </div>
          {analysis.positiveSignals?.length ? (
            <ul className="space-y-1.5 text-xs leading-relaxed text-slate-200">
              {analysis.positiveSignals.map((sig, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>{sig}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">No strong positive legitimacy markers found.</p>
          )}
        </div>
      </div>

      {/* Recommendations + Suspicious Keywords */}
      {(analysis.recommendations?.length > 0 || analysis.suspiciousKeywords?.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {analysis.recommendations?.length > 0 && (
            <div className="rounded-xl border border-[#D2FF28]/20 bg-[#D2FF28]/[0.03] p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#D2FF28]">
                <Lightbulb className="h-4 w-4" />
                Recommended Next Steps
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-200">
                {analysis.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D2FF28]" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {analysis.suspiciousKeywords?.length > 0 && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.03] p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Tag className="h-4 w-4" />
                Suspicious Phrases &amp; Keywords
              </div>
              <div className="flex flex-wrap gap-1.5">
                {analysis.suspiciousKeywords.map((kw, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
