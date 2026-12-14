import { motion } from 'framer-motion';

export default function ConfidenceMeter({ confidence = 0, ringStroke = '#6366F1', ringTrack = 'rgba(99,102,241,0.15)' }) {
  const clamped = Math.max(0, Math.min(100, Number(confidence) || 0));
  const size = 168;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={ringTrack}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={ringStroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="font-display text-4xl font-extrabold tracking-tight text-white"
        >
          {clamped}%
        </motion.span>
        <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          AI Confidence
        </span>
      </div>
    </div>
  );
}
