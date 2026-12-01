import { Info } from 'lucide-react';

export function DemoBadge({ label = 'DEMO DATA', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4C95D]/25 text-[#18251E] border border-[#F4C95D]/60 ${className}`}
      title="Simulated data shown because external API keys are not configured"
    >
      <Info className="w-3.5 h-3.5 text-[#123D2B]" />
      {label}
    </span>
  );
}
