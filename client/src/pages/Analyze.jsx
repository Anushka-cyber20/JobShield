import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  Building2,
  Globe,
  Link2,
  Sparkles,
  X,
  AlertCircle,
  KeyRound,
  FileCheck2,
  Wand2,
} from 'lucide-react';
import { analyzeOfferLetter } from '../services/api';
import { saveAnalysisToHistory } from '../services/historyStorage';
import ScanningOverlay from '../components/ScanningOverlay';
import { SAMPLE_SCENARIOS } from '../utils/sampleScenarios';
import {
  UPLOAD_ACCEPT_ATTR,
  validateUploadFile,
} from '../utils/fileUpload';

export default function Analyze({ selectedScenario, onHistoryChange }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedSampleId, setSelectedSampleId] = useState('');
  const [isUsingSample, setIsUsingSample] = useState(false);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [jobPortalUrl, setJobPortalUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedScenario) {
      loadSample(selectedScenario);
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
    if (isUsingSample) {
      setSelectedSampleId('');
      setIsUsingSample(false);
      setText('');
      setCompanyName('');
      setCompanyWebsite('');
      setJobPortalUrl('');
    }
    setFile(candidate);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) validateAndSetFile(droppedFile);
  };

  const loadSample = (sc) => {
    setError(null);
    setFile(null);
    setIsUsingSample(true);
    setSelectedSampleId(sc.id);
    setText(sc.text);
    setCompanyName(sc.companyName || '');
    setCompanyWebsite(sc.companyWebsite || '');
    setJobPortalUrl(sc.jobPortalUrl || '');
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError(null);

    if (!file && text.trim().length < 20) {
      setError({
        message:
          'Please upload a PDF, DOCX, or Image offer letter or paste at least 20 characters of offer letter text.',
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
      onHistoryChange?.();
      navigate('/results', { state: { record: saved } });
    } catch (err) {
      setError({
        message: err.message || 'Analysis failed. Please try again.',
        code: err.code || 'API_ERROR',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D2FF28]">
            <Sparkles className="h-3.5 w-3.5" />
            Document Scanner
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Offer Letter Verifier
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Paste offer letter text or upload a PDF, DOCX, or Image (PNG/JPG/WEBP) with optional company and job portal URL.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Wand2 className="h-4 w-4 text-[#D2FF28]" />
          <select
            aria-label="Load one of 20 test sample letters"
            value={selectedSampleId}
            onChange={(e) => {
              const found = SAMPLE_SCENARIOS.find((s) => s.id === e.target.value);
              if (found) loadSample(found);
            }}
            className="rounded-xl border border-white/[0.12] bg-[#141920] px-3 py-2 text-xs text-slate-200 outline-none focus:border-[#D2FF28]/60"
          >
            <option value="">Load from 20 Test Samples...</option>
            {SAMPLE_SCENARIOS.map((sc, idx) => (
              <option key={sc.id} value={sc.id}>
                {idx + 1}. {sc.label} ({sc.expectedClass})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <ScanningOverlay fileName={file?.name} />
      ) : (
        <form onSubmit={handleAnalyze} className="panel-card space-y-6 p-6 sm:p-8">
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
                    : 'Unable to Complete Analysis'}
                </p>
                <p className="mt-1 text-xs leading-relaxed opacity-90">{error.message}</p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="companyName"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <Building2 className="h-3.5 w-3.5 text-[#D2FF28]" />
                Company Name
              </label>
              <input
                id="companyName"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Northstar Cloud"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>

            <div>
              <label
                htmlFor="companyWebsite"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <Globe className="h-3.5 w-3.5 text-[#D2FF28]" />
                Company Website
              </label>
              <input
                id="companyWebsite"
                type="text"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
                placeholder="https://company.com"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>

            <div>
              <label
                htmlFor="jobPortalUrl"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <Link2 className="h-3.5 w-3.5 text-[#D2FF28]" />
                Job Portal URL
              </label>
              <input
                id="jobPortalUrl"
                type="url"
                value={jobPortalUrl}
                onChange={(e) => setJobPortalUrl(e.target.value)}
                placeholder="https://linkedin.com/jobs/..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Upload className="h-3.5 w-3.5 text-[#D2FF28]" />
              Upload Offer Letter (PDF, DOCX, or Image)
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
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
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
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#D2FF28]/15 text-[#D2FF28]">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-200">
                  Drag &amp; drop your offer letter or screenshot here, or{' '}
                  <span className="text-[#D2FF28] underline">browse files</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Supports PDF, DOCX, and Images (PNG, JPG, JPEG, WEBP) up to 10 MB • Extracted with OCR in memory
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{file.name}</p>
                    <p className="text-xs text-emerald-300/80">
                      {(file.size / 1024).toFixed(1)} KB • Ready for backend extraction
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  aria-label="Remove uploaded file"
                  className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="offerText"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <FileText className="h-3.5 w-3.5 text-[#D2FF28]" />
                Paste Offer Letter Text {file ? '(Optional additional context)' : ''}
              </label>
              <span className="font-mono text-[11px] text-slate-500">{text.length} chars</span>
            </div>
            <textarea
              id="offerText"
              rows={8}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setIsUsingSample(false);
              }}
              placeholder="Paste the complete offer letter email or document text here..."
              className="w-full rounded-2xl border border-white/[0.1] bg-[#090C0F] p-4 text-sm leading-relaxed text-slate-100 placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
            />
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-4 sm:flex-row">
            <p className="text-xs text-slate-400">
              AI evaluates textual fraud signals; never share passwords or OTPs.
            </p>
            <button type="submit" className="btn-lime w-full px-8 py-3.5 text-sm font-bold sm:w-auto">
              <Sparkles className="h-4 w-4" />
              Analyze Now
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
