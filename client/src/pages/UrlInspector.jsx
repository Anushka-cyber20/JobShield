import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  FileCheck2,
  FileText,
  Globe,
  KeyRound,
  Link2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { inspectJobUrl } from '../services/api';
import { saveAnalysisToHistory } from '../services/historyStorage';
import AnalysisResultPanel from '../components/AnalysisResultPanel';
import ScanningOverlay from '../components/ScanningOverlay';
import { UPLOAD_ACCEPT_ATTR, validateUploadFile } from '../utils/fileUpload';

const PRESET_URLS = [
  {
    label: 'bit.ly Shortener',
    url: 'https://bit.ly/globaltech-fast-apply',
    company: 'Global Tech MNC',
    tone: 'text-amber-300 border-amber-500/30',
  },
  {
    label: 'Telegram Invite',
    url: 'https://t.me/digital_task_earners_vip',
    company: 'Digital Growth Media',
    tone: 'text-red-300 border-red-500/30',
  },
  {
    label: 'Google Form Fee Trap',
    url: 'https://forms.gle/infosys-direct-joining-fee',
    company: 'Infosys Global Hiring Desk',
    tone: 'text-red-300 border-red-500/30',
  },
  {
    label: 'Official Stripe Careers',
    url: 'https://stripe.com/jobs/university',
    company: 'Stripe',
    tone: 'text-emerald-300 border-emerald-500/30',
  },
];

function TelemetryBadge({ label, value, alert = false }) {
  return (
    <div
      className={`rounded-xl border px-3 py-2.5 ${
        alert ? 'border-amber-500/35 bg-amber-500/10' : 'border-white/[0.07] bg-[#0B0E11]'
      }`}
    >
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div
        className={`mt-1 truncate font-mono text-xs font-bold ${
          alert ? 'text-amber-200' : 'text-slate-100'
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export default function UrlInspector({ selectedScenario, onHistoryChange }) {
  const fileInputRef = useRef(null);

  const [url, setUrl] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resultRecord, setResultRecord] = useState(null);
  const [telemetry, setTelemetry] = useState(null);

  useEffect(() => {
    if (selectedScenario) {
      setUrl(selectedScenario.jobPortalUrl || selectedScenario.companyWebsite || '');
      setCompanyName(selectedScenario.companyName || '');
      setNotes(selectedScenario.text ? selectedScenario.text.slice(0, 500) : '');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setError(null);
    }
  }, [selectedScenario]);

  const validateAndSetFile = (candidate) => {
    if (!candidate) return;
    setError(null);
    const { valid, error: validationErr } = validateUploadFile(candidate);
    if (!valid) {
      setError(validationErr);
      return;
    }
    setFile(candidate);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) validateAndSetFile(dropped);
  };

  const clearForm = () => {
    setUrl('');
    setCompanyName('');
    setNotes('');
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setError(null);
  };

  const handleInspect = async (e) => {
    e.preventDefault();
    setError(null);

    if (!url.trim()) {
      setError({
        message: 'Please enter a recruitment or job portal URL to inspect.',
        code: 'EMPTY_URL',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await inspectJobUrl({
        url: url.trim(),
        companyName: companyName.trim(),
        notes: notes.trim(),
        file,
      });

      const saved = saveAnalysisToHistory({
        analysis: response.analysis,
        meta: {
          ...response.meta,
          scanKind: 'url',
          urlTelemetry: response.telemetry,
          sourceText: notes.trim() || response.meta?.extractedPreview || response.telemetry?.normalizedUrl || '',
        },
      });

      setTelemetry(response.telemetry || null);
      setResultRecord(saved);
      onHistoryChange?.();
    } catch (err) {
      setError({
        message: err.message || 'URL inspection failed. Please verify the URL format.',
        code: err.code || 'API_ERROR',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D2FF28]">
            <Globe className="h-3.5 w-3.5" />
            Domain &amp; Link Risk Analysis
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
            URL Inspector
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Inspect job application links, shortened URLs, Telegram/WhatsApp invites, and optional
            page screenshots or documents (Image, PDF, DOCX).
          </p>
        </div>

        <button type="button" onClick={clearForm} className="btn-dark w-fit px-3 py-2 text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {loading ? (
        <ScanningOverlay fileName={file?.name || url} />
      ) : (
        <form onSubmit={handleInspect} className="panel-card space-y-5 p-6 sm:p-7">
          {error && (
            <div
              className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                error.code === 'GROQ_API_KEY_MISSING' || error.code === 'GROQ_AUTH_ERROR'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-red-500/40 bg-red-500/10 text-red-200'
              }`}
            >
              {error.code === 'GROQ_API_KEY_MISSING' || error.code === 'GROQ_AUTH_ERROR' ? (
                <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              )}
              <div className="flex-1">
                <p className="font-semibold">
                  {error.code === 'GROQ_API_KEY_MISSING'
                    ? 'Groq API Key Configuration Required'
                    : 'Unable to Inspect URL'}
                </p>
                <p className="mt-1 text-xs leading-relaxed opacity-90">{error.message}</p>
              </div>
            </div>
          )}

          {/* Target URL + Quick Presets */}
          <div>
            <label
              htmlFor="inspectUrlInput"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              <Link2 className="h-3.5 w-3.5 text-[#D2FF28]" />
              Target Recruitment / Portal URL *
            </label>
            <input
              id="inspectUrlInput"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://careers.company.com/apply or bit.ly/..."
              className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-4 py-3 font-mono text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
            />

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-slate-500">Test presets:</span>
              {PRESET_URLS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => {
                    setUrl(preset.url);
                    setCompanyName(preset.company);
                    setError(null);
                  }}
                  className={`rounded-lg border bg-[#090C0F] px-2.5 py-1 text-[11px] font-medium transition hover:bg-white/[0.06] ${preset.tone}`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="urlCompanyName"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <Building2 className="h-3.5 w-3.5 text-[#D2FF28]" />
                Claimed Company Name (Optional)
              </label>
              <input
                id="urlCompanyName"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Infosys, Stripe, TCS"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>

            <div>
              <label
                htmlFor="urlNotes"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <FileText className="h-3.5 w-3.5 text-[#D2FF28]" />
                Message / Context Notes (Optional)
              </label>
              <input
                id="urlNotes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Where did you receive this link? Any fee mentioned?"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>
          </div>

          {/* Optional Attachment */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Upload className="h-3.5 w-3.5 text-[#D2FF28]" />
              Attach Screenshot or Document for Additional Context (Optional — Image, PDF, DOCX)
            </label>

            {!file ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition ${
                  isDragging
                    ? 'border-[#D2FF28] bg-[#D2FF28]/10'
                    : 'border-white/15 bg-[#090C0F] hover:border-[#D2FF28]/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={UPLOAD_ACCEPT_ATTR}
                  className="hidden"
                  onChange={(e) => validateAndSetFile(e.target.files?.[0])}
                />
                <p className="text-xs font-medium text-slate-200">
                  Drag &amp; drop a screenshot of the website/email, PDF, or DOCX, or{' '}
                  <span className="text-[#D2FF28] underline">browse</span>
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  PNG, JPG, JPEG, WEBP (OCR), PDF, DOCX up to 10 MB
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                <div className="flex items-center gap-3">
                  <FileCheck2 className="h-5 w-5 text-emerald-300" />
                  <div>
                    <p className="text-sm font-semibold text-white">{file.name}</p>
                    <p className="text-xs text-emerald-300/80">
                      {(file.size / 1024).toFixed(1)} KB • Attached for URL context analysis
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  aria-label="Remove attached file"
                  className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-4 sm:flex-row">
            <p className="text-xs text-slate-400">
              Checks HTTPS, URL shorteners, messaging redirects, free hosting, IP hosts, and brand mismatch.
            </p>
            <button type="submit" className="btn-lime w-full px-7 py-3 text-sm font-bold sm:w-auto">
              <Sparkles className="h-4 w-4" />
              Inspect URL
            </button>
          </div>
        </form>
      )}

      {/* Structural URL Telemetry */}
      {telemetry && !loading && (
        <div className="panel-card space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-white">
              {telemetry.isShortener || telemetry.isMessagingRedirect || telemetry.hasIpHost || !telemetry.hasHttps ? (
                <ShieldAlert className="h-4 w-4 text-amber-400" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              )}
              Lexical URL Structural Telemetry
            </h2>
            <span className="font-mono text-[11px] text-slate-400">{telemetry.hostname}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <TelemetryBadge
              label="Protocol"
              value={telemetry.protocol?.toUpperCase() || 'UNKNOWN'}
              alert={!telemetry.hasHttps}
            />
            <TelemetryBadge
              label="URL Shortener"
              value={telemetry.isShortener ? 'YES (Obfuscated)' : 'No'}
              alert={telemetry.isShortener}
            />
            <TelemetryBadge
              label="Messaging Redirect"
              value={telemetry.isMessagingRedirect ? 'YES (Chat App)' : 'No'}
              alert={telemetry.isMessagingRedirect}
            />
            <TelemetryBadge
              label="Free Hosting / Form"
              value={telemetry.isFreeHostingOrForm ? 'YES (Unofficial)' : 'No'}
              alert={telemetry.isFreeHostingOrForm}
            />
            <TelemetryBadge
              label="Hostname"
              value={telemetry.hostname || '-'}
              alert={telemetry.hasIpHost || telemetry.hasPunycode}
            />
            <TelemetryBadge
              label="IP Address Host"
              value={telemetry.hasIpHost ? 'YES (High Risk)' : 'No'}
              alert={telemetry.hasIpHost}
            />
            <TelemetryBadge
              label="Punycode Spoof"
              value={telemetry.hasPunycode ? 'Detected (xn--)' : 'None'}
              alert={telemetry.hasPunycode}
            />
            <TelemetryBadge
              label="Domain Hyphens"
              value={String(telemetry.hyphenCount ?? 0)}
              alert={(telemetry.hyphenCount || 0) >= 2}
            />
          </div>
        </div>
      )}

      {resultRecord && !loading && <AnalysisResultPanel record={resultRecord} />}
    </div>
  );
}
