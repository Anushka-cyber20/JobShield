import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ScanLine, Shield, FileSearch, Sparkles } from 'lucide-react';

const SCAN_STEPS = [
  'Extracting document text and formatting signals...',
  'Inspecting HR contact details, domains & offer structure...',
  'Evaluating payment demands, urgency cues & fraud indicators...',
  'Synthesizing structured Groq AI risk assessment...',
];

export default function ScanningOverlay({ fileName }) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % SCAN_STEPS.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="panel-card relative overflow-hidden border-[#D2FF28]/30 p-8 sm:p-10"
    >
      <motion.div
        animate={{ y: ['-20%', '120%'] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-[#D2FF28]/15 to-transparent"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-[#D2FF28]/40 bg-[#D2FF28]/10 shadow-lime">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-1 rounded-xl border border-dashed border-[#D2FF28]/50"
          />
          <ScanLine className="h-9 w-9 text-[#D2FF28]" />
        </div>

        <h3 className="mt-6 font-display text-xl font-bold text-white">
          Groq AI Scanner Running
        </h3>
        {fileName && (
          <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1 text-xs text-slate-300">
            <FileSearch className="h-3.5 w-3.5 text-[#D2FF28]" />
            {fileName}
          </p>
        )}

        <p className="mt-4 max-w-md text-sm text-[#D2FF28]/90">{SCAN_STEPS[stepIdx]}</p>

        <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-3 text-left text-xs text-slate-400">
          <div className="rounded-xl border border-white/10 bg-[#0B0E11] p-3">
            <Shield className="mb-1.5 h-4 w-4 text-emerald-400" />
            Domain &amp; Identity
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0B0E11] p-3">
            <FileSearch className="mb-1.5 h-4 w-4 text-[#D2FF28]" />
            Terms &amp; Fee Scan
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0B0E11] p-3">
            <Sparkles className="mb-1.5 h-4 w-4 text-amber-400" />
            Groq Risk Score
          </div>
        </div>
      </div>
    </motion.div>
  );
}
