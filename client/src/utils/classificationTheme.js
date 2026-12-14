import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';

export const CLASSIFICATION_THEMES = {
  Genuine: {
    label: 'Genuine',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    glowClass: 'shadow-[0_0_45px_-12px_rgba(16,185,129,0.45)]',
    ringStroke: '#10B981',
    ringTrack: 'rgba(16, 185, 129, 0.15)',
    textClass: 'text-emerald-400',
    bgSoft: 'bg-emerald-500/10',
    borderSoft: 'border-emerald-500/25',
    icon: ShieldCheck,
    tagline: 'Consistent with standard professional offer documentation.',
  },
  Fake: {
    label: 'Fake',
    badgeClass: 'bg-red-500/15 text-red-300 border-red-500/35',
    glowClass: 'shadow-[0_0_45px_-12px_rgba(239,68,68,0.45)]',
    ringStroke: '#EF4444',
    ringTrack: 'rgba(239, 68, 68, 0.15)',
    textClass: 'text-red-400',
    bgSoft: 'bg-red-500/10',
    borderSoft: 'border-red-500/25',
    icon: ShieldAlert,
    tagline: 'Strong indicators of recruitment fraud or scam patterns.',
  },
  Suspicious: {
    label: 'Suspicious',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    glowClass: 'shadow-[0_0_45px_-12px_rgba(245,158,11,0.45)]',
    ringStroke: '#F59E0B',
    ringTrack: 'rgba(245, 158, 11, 0.15)',
    textClass: 'text-amber-400',
    bgSoft: 'bg-amber-500/10',
    borderSoft: 'border-amber-500/25',
    icon: AlertTriangle,
    tagline: 'Notable irregularities detected. Independently verify before acting.',
  },
  Uncertain: {
    label: 'Uncertain',
    badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
    glowClass: 'shadow-[0_0_45px_-12px_rgba(148,163,184,0.3)]',
    ringStroke: '#94A3B8',
    ringTrack: 'rgba(148, 163, 184, 0.15)',
    textClass: 'text-slate-300',
    bgSoft: 'bg-slate-500/10',
    borderSoft: 'border-slate-500/25',
    icon: HelpCircle,
    tagline: 'Insufficient or ambiguous evidence for a definitive risk classification.',
  },
};

export function getClassificationTheme(classification) {
  return CLASSIFICATION_THEMES[classification] || CLASSIFICATION_THEMES.Uncertain;
}

export const RISK_LEVEL_BADGES = {
  Low: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  High: 'bg-red-500/15 text-red-300 border-red-500/30',
};
