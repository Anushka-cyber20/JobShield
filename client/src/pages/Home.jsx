import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  FileText,
  Upload,
  Cpu,
  CheckCircle2,
  Lock,
  FileDown,
  Zap,
  ArrowRight,
  SearchCheck,
  ShieldAlert,
} from 'lucide-react';
import { computeSessionStats } from '../services/historyStorage';
import SignalBarChart from '../components/SignalBarChart';
import { SAMPLE_SCENARIOS } from '../utils/sampleScenarios';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Upload,
    title: 'Paste or Upload Any Format',
    desc: 'Drop a PDF, DOCX, or Image screenshot (PNG/JPG/WEBP), or paste offer text, job listings, or portal URLs.',
  },
  {
    step: '02',
    icon: Cpu,
    title: 'Groq AI Fraud Risk Scan',
    desc: 'Our backend extracts text and evaluates 11 recruitment fraud vectors including fee demands, domains, and impersonation.',
  },
  {
    step: '03',
    icon: FileDown,
    title: 'Review Report & Verify Safely',
    desc: 'Receive a structured classification, red flags, positive signals, recommendations, and downloadable PDF report.',
  },
];

const FEATURES = [
  {
    icon: FileText,
    title: 'PDF, DOCX & Image OCR Extraction',
    desc: 'Secure in-memory backend parsing for PDF, Word documents, and screenshots via Tesseract OCR without storing files on disk.',
  },
  {
    icon: ShieldAlert,
    title: '11-Point Scam Vector Analysis',
    desc: 'Detects registration fee traps, suspicious free email domains, unrealistic stipends, and urgency tactics.',
  },
  {
    icon: SearchCheck,
    title: 'Balanced Evidence Scoring',
    desc: 'Avoids false alarms from single minor typos—evaluates context across Genuine, Fake, Suspicious, and Uncertain.',
  },
  {
    icon: Lock,
    title: 'Zero-Database Privacy',
    desc: 'No accounts, no backend database. Your scan history stays strictly inside your browser via localStorage.',
  },
  {
    icon: Zap,
    title: 'Ultra-Fast Groq Inference',
    desc: 'Powered by the official Groq Node.js SDK with strict backend JSON schema validation.',
  },
  {
    icon: FileDown,
    title: 'Instant PDF Reports',
    desc: 'Export clean, shareable PDF verification summaries or copy results with one click.',
  },
];

export default function Home() {
  const [sessionStats, setSessionStats] = useState({
    total: 0,
    genuine: 0,
    fake: 0,
    suspicious: 0,
    uncertain: 0,
  });

  useEffect(() => {
    setSessionStats(computeSessionStats());
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel-card relative overflow-hidden p-8 sm:p-10"
      >
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D2FF28]/35 bg-[#D2FF28]/10 px-3 py-1 text-xs font-semibold text-[#D2FF28]">
            <ShieldCheck className="h-3.5 w-3.5" />
            JobShield · Recruitment Fraud Detection Platform
          </div>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Don&apos;t Get Trapped by{' '}
            <span className="text-[#D2FF28]">Fake Internship Offers.</span>
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            Protect your career with AI-powered internship and job offer verification. Upload a PDF,
            DOCX, or Image screenshot—or inspect job listings and portal URLs—to uncover hidden
            scam signals in seconds.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/analyze" className="btn-lime px-6 py-3 text-sm font-bold">
              Analyze Your Offer Letter
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/" className="btn-dark px-5 py-3 text-sm">
              Open Command Dashboard
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-5 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#D2FF28]" />
              PDF, DOCX &amp; Image OCR Supported
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#D2FF28]" />
              20 Built-In Detection Samples
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#D2FF28]" />
              Instant PDF Report
            </span>
          </div>
        </div>
      </motion.section>

      {/* Live Session Stats + Coverage Bar Chart */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-2xl bg-[#D2FF28] p-5 text-[#090C0F]">
            <p className="text-[11px] font-bold uppercase tracking-wider opacity-75">
              Live Session Scans
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold">{sessionStats.total}</p>
            <p className="mt-1 text-xs font-medium opacity-75">Stored in browser localStorage</p>
          </div>

          <div className="panel-card p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              Genuine Classified
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-emerald-300">
              {sessionStats.genuine}
            </p>
            <p className="mt-1 text-xs text-slate-400">In current browser session</p>
          </div>

          <div className="panel-card p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-red-400">
              Fake / Suspicious
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-red-300">
              {sessionStats.fake + sessionStats.suspicious}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {sessionStats.fake} Fake · {sessionStats.suspicious} Suspicious
            </p>
          </div>

          <div className="panel-card p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D2FF28]">
              Illustrative Check Scope
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-white">11 Vectors</p>
            <p className="mt-1 text-xs text-slate-400">Fees, domains, portal URL &amp; grammar</p>
          </div>
        </div>

        <div className="panel-card p-6 lg:col-span-5">
          <SignalBarChart
            title="Test Dataset Distribution"
            subtitle={`${SAMPLE_SCENARIOS.length} samples`}
            items={[
              {
                label: 'Fake Scam Scenarios',
                value: SAMPLE_SCENARIOS.filter((s) => s.expectedClass === 'Fake').length,
                color: '#EF4444',
              },
              {
                label: 'Suspicious Scenarios',
                value: SAMPLE_SCENARIOS.filter((s) => s.expectedClass === 'Suspicious').length,
                color: '#F59E0B',
              },
              {
                label: 'Genuine Offer Scenarios',
                value: SAMPLE_SCENARIOS.filter((s) => s.expectedClass === 'Genuine').length,
                color: '#10B981',
              },
              {
                label: 'Uncertain Scenarios',
                value: SAMPLE_SCENARIOS.filter((s) => s.expectedClass === 'Uncertain').length,
                color: '#94A3B8',
              },
            ]}
          />
        </div>
      </section>

      {/* How It Works */}
      <section>
        <h2 className="font-display text-xl font-bold text-white">How It Works</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="panel-card-hover p-6">
                <span className="font-mono text-xs font-bold text-[#D2FF28]">STEP {item.step}</span>
                <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#D2FF28]/15 text-[#D2FF28]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section>
        <h2 className="font-display text-xl font-bold text-white">Core Features</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="panel-card-hover p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-[#D2FF28]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3 font-display text-sm font-bold text-white">{feat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why JobShield */}
      <section className="panel-card border-[#D2FF28]/25 p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D2FF28]">
              Why JobShield
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-white">
              Transparent Risk Reasoning—Never Blind Guesswork
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Scam letters often copy real corporate branding while sneaking in refundable fees or
              free Gmail HR contacts. JobShield analyzes the complete document and job portal URL,
              explaining every red flag and positive signal without claiming external corporate
              verification it hasn&apos;t performed.
            </p>
          </div>
          <Link to="/analyze" className="btn-lime shrink-0 text-sm font-bold">
            Start Scan Now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
