import { X, KeyRound, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export default function GroqStatusModal({ open, onClose, apiStatus, onRefresh }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="panel-card w-full max-w-lg overflow-hidden border-white/[0.12]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[#D2FF28]" />
            <h2 className="font-display text-lg font-bold text-white">
              JobShield · Groq Engine Status
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close status modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-sm text-slate-300">
          <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0E11] p-4">
            <div className="flex items-center gap-3">
              {apiStatus.ok && apiStatus.groqConfigured ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-amber-400" />
              )}
              <div>
                <p className="font-semibold text-white">
                  {!apiStatus.ok
                    ? 'Backend Server Offline'
                    : apiStatus.groqConfigured
                      ? 'Groq API Connected'
                      : 'Groq API Key Missing'}
                </p>
                <p className="text-xs text-slate-400">
                  Model:{' '}
                  <code className="text-slate-200">
                    {apiStatus.model || 'llama-3.3-70b-versatile'}
                  </code>
                </p>
              </div>
            </div>

            <button type="button" onClick={onRefresh} className="btn-dark px-3 py-1.5 text-xs">
              <RefreshCw className="h-3.5 w-3.5" />
              Recheck
            </button>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0B0E11] p-4 text-xs leading-relaxed text-slate-400">
            <p className="font-semibold text-slate-200">Secure Key Configuration</p>
            <p className="mt-1">
              Your Groq API key is stored securely on the backend in{' '}
              <code className="text-[#D2FF28]">trustletter-ai/server/.env</code> and is never exposed
              to browser code.
            </p>
            <pre className="mt-2.5 overflow-x-auto rounded-lg bg-[#07090C] p-3 font-mono text-[11px] text-slate-300">
{`GROQ_API_KEY=gsk_your_actual_key_here
PORT=5000
GROQ_MODEL=llama-3.3-70b-versatile`}
            </pre>
            <p className="mt-2">
              Manage keys at{' '}
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noreferrer"
                className="text-[#D2FF28] underline"
              >
                console.groq.com/keys
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
