import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Building2,
  Coins,
  FileCheck2,
  FileText,
  KeyRound,
  Link2,
  RotateCcw,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { scanJobListing } from '../services/api';
import { saveAnalysisToHistory } from '../services/historyStorage';
import AnalysisResultPanel from '../components/AnalysisResultPanel';
import ScanningOverlay from '../components/ScanningOverlay';
import { SAMPLE_SCENARIOS } from '../utils/sampleScenarios';
import { UPLOAD_ACCEPT_ATTR, validateUploadFile } from '../utils/fileUpload';

export default function ListingScanner({ selectedScenario, onHistoryChange }) {
  const fileInputRef = useRef(null);

  const [selectedSampleId, setSelectedSampleId] = useState('');
  const [isUsingSample, setIsUsingSample] = useState(false);
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [compensation, setCompensation] = useState('');
  const [jobPortalUrl, setJobPortalUrl] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resultRecord, setResultRecord] = useState(null);

  useEffect(() => {
    if (selectedScenario) {
      applySample(selectedScenario);
    }
  }, [selectedScenario]);

  const applySample = (sc) => {
    setError(null);
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsUsingSample(true);
    setSelectedSampleId(sc.id);
    setTitle(sc.label || '');
    setCompanyName(sc.companyName || '');
    setCompensation('');
    setJobPortalUrl(sc.jobPortalUrl || '');
    setDescription(sc.text || '');
  };

  const clearForm = () => {
    setSelectedSampleId('');
    setIsUsingSample(false);
    setTitle('');
    setCompanyName('');
    setCompensation('');
    setJobPortalUrl('');
    setDescription('');
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setError(null);
  };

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
      setTitle('');
      setCompanyName('');
      setCompensation('');
      setJobPortalUrl('');
      setDescription('');
    }
    setFile(candidate);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) validateAndSetFile(dropped);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!file && description.trim().length < 20) {
      setError({
        message:
          'Please enter at least 20 characters of job listing details or upload a PDF, DOCX, or Image screenshot.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await scanJobListing({
        title: title.trim(),
        companyName: companyName.trim(),
        compensation: compensation.trim(),
        jobPortalUrl: jobPortalUrl.trim(),
        description: description.trim(),
        file,
      });

      const saved = saveAnalysisToHistory({
        analysis: response.analysis,
        meta: {
          ...response.meta,
          scanKind: 'listing',
          jobTitle: title.trim() || null,
          compensation: compensation.trim() || null,
          sourceText: description.trim() || response.meta?.extractedPreview || '',
        },
      });

      setResultRecord(saved);
      onHistoryChange?.();
    } catch (err) {
      setError({
        message: err.message || 'Listing scan failed. Please try again.',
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
            <Search className="h-3.5 w-3.5" />
            Job &amp; Internship Posting Audit
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Listing Scanner
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Scan job descriptions, WhatsApp/Telegram job forwards, or uploaded listing screenshots
            (Image, PDF, DOCX) for recruitment scam markers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Load a sample job listing scenario"
            value={selectedSampleId}
            onChange={(e) => {
              const found = SAMPLE_SCENARIOS.find((s) => s.id === e.target.value);
              if (found) applySample(found);
            }}
            className="rounded-xl border border-white/[0.12] bg-[#141920] px-3 py-2 text-xs text-slate-200 outline-none focus:border-[#D2FF28]/60"
          >
            <option value="">Load Sample Listing...</option>
            {SAMPLE_SCENARIOS.map((sc, idx) => (
              <option key={sc.id} value={sc.id}>
                {idx + 1}. {sc.label} ({sc.expectedClass})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={clearForm}
            className="btn-dark px-3 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {loading ? (
        <ScanningOverlay fileName={file?.name} />
      ) : (
        <form onSubmit={handleSubmit} className="panel-card space-y-5 p-6 sm:p-7">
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
                    : 'Unable to Scan Listing'}
                </p>
                <p className="mt-1 text-xs leading-relaxed opacity-90">{error.message}</p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="listingTitle"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <Briefcase className="h-3.5 w-3.5 text-[#D2FF28]" />
                Job / Internship Title
              </label>
              <input
                id="listingTitle"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Software Engineering Intern"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>

            <div>
              <label
                htmlFor="listingCompany"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <Building2 className="h-3.5 w-3.5 text-[#D2FF28]" />
                Company / Recruiter Name
              </label>
              <input
                id="listingCompany"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Northstar Cloud"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>

            <div>
              <label
                htmlFor="listingComp"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <Coins className="h-3.5 w-3.5 text-[#D2FF28]" />
                Stipend / Salary Offered
              </label>
              <input
                id="listingComp"
                type="text"
                value={compensation}
                onChange={(e) => setCompensation(e.target.value)}
                placeholder="e.g., Rs. 25,000/month or $45/hr"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>

            <div>
              <label
                htmlFor="listingUrl"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <Link2 className="h-3.5 w-3.5 text-[#D2FF28]" />
                Job Portal / Application URL
              </label>
              <input
                id="listingUrl"
                type="url"
                value={jobPortalUrl}
                onChange={(e) => setJobPortalUrl(e.target.value)}
                placeholder="https://careers.company.com/role"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090C0F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
              />
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Upload className="h-3.5 w-3.5 text-[#D2FF28]" />
              Upload Listing Screenshot or Document (Image, PDF, or DOCX)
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
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#D2FF28]/15 text-[#D2FF28]">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-2.5 text-sm font-medium text-slate-200">
                  Drag &amp; drop a job post screenshot, PDF, or DOCX, or{' '}
                  <span className="text-[#D2FF28] underline">browse files</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Supports PNG, JPG, JPEG, WEBP (OCR), PDF, and DOCX up to 10 MB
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
                      {(file.size / 1024).toFixed(1)} KB • Ready for extraction &amp; scan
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

          {/* Listing Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="listingDesc"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                <FileText className="h-3.5 w-3.5 text-[#D2FF28]" />
                Job Listing Description {file ? '(Optional additional text)' : ''}
              </label>
              <span className="font-mono text-[11px] text-slate-500">{description.length} chars</span>
            </div>
            <textarea
              id="listingDesc"
              rows={6}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setIsUsingSample(false);
              }}
              placeholder="Paste the job posting, recruiter WhatsApp/Telegram message, or internship advertisement here..."
              className="w-full rounded-2xl border border-white/[0.1] bg-[#090C0F] p-4 text-sm leading-relaxed text-slate-100 placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
            />
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-4 sm:flex-row">
            <p className="text-xs text-slate-400">
              Detects task scams, upfront fee traps, unverified recruiters, and off-platform redirects.
            </p>
            <button type="submit" className="btn-lime w-full px-7 py-3 text-sm font-bold sm:w-auto">
              <Sparkles className="h-4 w-4" />
              Scan Listing
            </button>
          </div>
        </form>
      )}

      {resultRecord && !loading && <AnalysisResultPanel record={resultRecord} />}
    </div>
  );
}
