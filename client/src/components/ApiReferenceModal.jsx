import { X, Code2, Server } from 'lucide-react';

export default function ApiReferenceModal({ open, onClose }) {
  if (!open) return null;

  const endpoints = [
    {
      method: 'GET',
      path: '/api/health',
      desc: 'Checks backend availability, active Groq model, and whether GROQ_API_KEY is configured.',
    },
    {
      method: 'POST',
      path: '/api/analyze',
      desc: 'Offer Letter Verifier & Dashboard Quick Scan. Accepts text + PDF, DOCX, or Image (PNG/JPG/WEBP, max 10 MB) with optional companyName, companyWebsite, jobPortalUrl.',
    },
    {
      method: 'POST',
      path: '/api/scan-listing',
      desc: 'Listing Scanner. Evaluates job/internship postings (title, companyName, compensation, jobPortalUrl, description) or uploaded listing screenshots/PDF/DOCX.',
    },
    {
      method: 'POST',
      path: '/api/inspect-url',
      desc: 'URL Inspector. Parses lexical URL signals (HTTPS, shorteners, messaging redirects, free hosting, IP host) and returns structured Groq risk assessment.',
    },
    {
      method: 'POST',
      path: '/api/ai-agent',
      desc: 'AI Agent Investigator. Conversational fraud Q&A with optional PDF, DOCX, or Image attachment.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="panel-card w-full max-w-2xl overflow-hidden border-white/[0.12]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-[#D2FF28]" />
            <h2 className="font-display text-lg font-bold text-white">
              JobShield · API Reference
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API reference"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-3.5 overflow-y-auto p-6 text-sm text-slate-300">
          {endpoints.map((ep) => (
            <div key={ep.path} className="rounded-xl border border-white/[0.08] bg-[#0B0E11] p-4">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${
                    ep.method === 'GET'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-[#D2FF28]/20 text-[#D2FF28]'
                  }`}
                >
                  {ep.method}
                </span>
                <code className="font-mono text-xs text-white">{ep.path}</code>
              </div>
              <p className="mt-2 text-xs text-slate-400">{ep.desc}</p>
            </div>
          ))}

          <div className="flex items-center gap-2 pt-1 text-xs text-slate-400">
            <Server className="h-4 w-4 text-[#D2FF28]" />
            <span>
              Zero database: analysis history is stored strictly in browser localStorage.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
