import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, ChevronDown, Code2, Menu } from 'lucide-react';
import { SAMPLE_SCENARIOS } from '../utils/sampleScenarios';

const TAG_STYLE = {
  Fake: 'bg-red-500/20 text-red-300',
  Suspicious: 'bg-amber-500/20 text-amber-300',
  Genuine: 'bg-emerald-500/20 text-emerald-300',
  Uncertain: 'bg-slate-500/25 text-slate-300',
};

export default function Navbar({
  apiStatus,
  sessionCount = 0,
  onSelectScenario,
  onOpenApiModal,
  onToggleMobileSidebar,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [classFilter, setClassFilter] = useState('All');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const visibleSamples =
    classFilter === 'All'
      ? SAMPLE_SCENARIOS
      : SAMPLE_SCENARIOS.filter((s) => s.expectedClass === classFilter);

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#0F1318]/95 px-4 backdrop-blur-md sm:px-6">
      {/* Left: Mobile toggle + Brand */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#171C24] text-slate-200 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D2FF28] text-[#090C0F] shadow-sm">
            <ShieldCheck className="h-5 w-5 stroke-[2.4]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-extrabold tracking-tight text-white">
                JobShield
              </span>
              <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                v2.0
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-400 sm:block">
              Recruitment Fraud Detection Platform
            </p>
          </div>
        </Link>
      </div>

      {/* Right Status Pill + 20 Sample Scenarios + API Reference */}
      <div className="flex items-center gap-2.5">
        <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-[#141920] px-3.5 py-1.5 text-xs md:flex">
          <span
            className={`h-2 w-2 rounded-full ${
              !apiStatus.ok
                ? 'bg-red-400'
                : apiStatus.groqConfigured
                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                  : 'bg-amber-400'
            }`}
          />
          <span className="text-slate-200">
            {!apiStatus.ok
              ? 'Backend offline'
              : apiStatus.groqConfigured
                ? 'Groq online'
                : 'Key needed'}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">Session scans</span>
          <span className="font-mono font-bold text-[#D2FF28]">{sessionCount}</span>
        </div>

        {/* 20 Sample Scenarios Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D2FF28]/30 bg-[#D2FF28]/10 px-3 py-1.5 text-xs font-semibold text-[#D2FF28] transition hover:bg-[#D2FF28]/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sample Scenarios ({SAMPLE_SCENARIOS.length})</span>
            <span className="sm:hidden">Samples ({SAMPLE_SCENARIOS.length})</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {dropdownOpen && (
            <div className="panel-card absolute right-0 mt-2 w-80 overflow-hidden border-white/[0.12] shadow-2xl">
              <div className="border-b border-white/[0.08] px-3 py-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  20 Detection Test Samples
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {['All', 'Fake', 'Suspicious', 'Genuine', 'Uncertain'].map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setClassFilter(cls)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                        classFilter === cls
                          ? 'bg-[#D2FF28] text-[#090C0F]'
                          : 'bg-white/[0.05] text-slate-400 hover:text-white'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-72 space-y-0.5 overflow-y-auto p-1.5">
                {visibleSamples.map((sc, idx) => {
                  const Icon = sc.icon;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        onSelectScenario(sc);
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#D2FF28]" />
                        <span className="truncate">
                          {idx + 1}. {sc.label}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          TAG_STYLE[sc.expectedClass] || TAG_STYLE.Uncertain
                        }`}
                      >
                        {sc.expectedClass}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenApiModal}
          className="hidden items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#171C24] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/[0.2] hover:text-white sm:inline-flex"
        >
          <Code2 className="h-3.5 w-3.5 text-slate-400" />
          API Reference
        </button>
      </div>
    </header>
  );
}
