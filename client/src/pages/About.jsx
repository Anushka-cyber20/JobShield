import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Cpu,
  Lock,
  AlertOctagon,
  CheckCircle2,
  ArrowRight,
  Scale,
} from 'lucide-react';

const COMMON_RED_FLAGS = [
  'Requests for registration, onboarding, laptop, or security deposits via UPI, bank transfer, or crypto.',
  'Official-sounding MNC names paired with free @gmail.com, @outlook.com, or @yahoo.com recruiter emails.',
  'Direct selection without any real technical or HR interview, coupled with urgent 24-hour deadlines.',
  'Unrealistic stipend or perks ("Rs. 80,000/month for 1 hour/day + free laptop") for entry-level internships.',
  'Missing physical office address, reporting manager details, or suspicious URL-shortener job portal links.',
];

export default function About() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="panel-card p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D2FF28]/35 bg-[#D2FF28]/10 px-3 py-1 text-xs font-semibold text-[#D2FF28]">
          <ShieldCheck className="h-3.5 w-3.5" />
          JobShield · Safety Guidelines &amp; Methodology
        </span>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
          Protecting Students &amp; Job Seekers from Recruitment Fraud
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          JobShield combines fast PDF, DOCX, and Image (OCR) text extraction with Groq-powered AI
          fraud risk analysis across offer letters, job listings, portal URLs, and interactive agent
          chats before you share sensitive documents or make payments.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="panel-card p-6">
          <Cpu className="h-6 w-6 text-[#D2FF28]" />
          <h2 className="mt-3 font-display text-base font-bold text-white">Groq AI Engine</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            The Express backend sends extracted offer letter text and portal metadata to the
            official Groq Node.js SDK, evaluating 11 fraud dimensions with strict JSON validation.
          </p>
        </div>

        <div className="panel-card p-6">
          <Lock className="h-6 w-6 text-[#D2FF28]" />
          <h2 className="mt-3 font-display text-base font-bold text-white">Zero Database Privacy</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            No accounts, no database. Uploaded PDF, DOCX, and Image files are parsed and OCR-scanned
            in memory and never saved on the server; history stays strictly in browser localStorage.
          </p>
        </div>

        <div className="panel-card p-6">
          <Scale className="h-6 w-6 text-[#D2FF28]" />
          <h2 className="mt-3 font-display text-base font-bold text-white">Honest Risk Scoring</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            AI confidence reflects textual certainty—not external company verification or calibrated
            probability. Ambiguous snippets are marked Uncertain.
          </p>
        </div>
      </div>

      <div className="panel-card p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <AlertOctagon className="h-5 w-5 text-red-400" />
          <h2 className="font-display text-lg font-bold text-white">
            Top Internship &amp; Job Scam Warning Signs
          </h2>
        </div>
        <ul className="mt-4 space-y-3">
          {COMMON_RED_FLAGS.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D2FF28]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
          <p className="text-xs text-slate-400">
            Want to verify an offer letter right now?
          </p>
          <Link to="/analyze" className="btn-lime px-4 py-2 text-xs font-bold">
            Open Offer Letter Verifier
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
