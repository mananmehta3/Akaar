import { useLocation, useNavigate } from 'react-router-dom';
import { TrendingUp, Clock3, Briefcase, Wallet, Info } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import { formatINR } from '../../lib/format';

const TIER_MULT: Record<string, number> = { budget: 0.82, standard: 1, premium: 1.28 };

export default function EarningsEstimate() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as { model?: string; pricing?: string }) ?? {};
  const model = state.model || 'Your printer';
  const mult = TIER_MULT[state.pricing ?? 'standard'];

  const idleHours = 60;
  const estimatedJobs = Math.round(15 * (mult > 1 ? 0.9 : mult < 1 ? 1.15 : 1));
  const earnings = Math.round((65000 * mult) / 500) * 500;

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title="Earnings Estimate" />

      <div className="flex-1 px-5 pb-10 pt-3">
        <div className="flex items-center gap-2 rounded-2xl bg-trust-50 px-3.5 py-3 text-[12px] text-trust-700">
          <TrendingUp size={15} className="shrink-0" />
          You&rsquo;re listed! Here&rsquo;s what {model} could earn from idle capacity.
        </div>

        <h1 className="mt-5 text-[13px] font-semibold uppercase tracking-wide text-ink-400">Your printer</h1>
        <p className="mt-1 text-[18px] font-bold text-ink-950">{model}</p>

        <h2 className="mb-3 mt-6 text-[13px] font-semibold uppercase tracking-wide text-ink-400">
          Estimated monthly opportunity
        </h2>
        <div className="space-y-2.5">
          <EstimateRow icon={Clock3} label="Idle capacity" value={`${idleHours} hours/month`} />
          <EstimateRow icon={Briefcase} label="Estimated jobs" value={`${estimatedJobs}`} />
          <EstimateRow icon={Wallet} label="Potential earnings" value={`${formatINR(earnings)}/month`} highlight />
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-2xl bg-ink-50 px-3.5 py-3 text-[11.5px] text-ink-500">
          <Info size={14} className="mt-0.5 shrink-0" />
          This is an estimate based on similar printers nearby, not a guaranteed income.
        </div>
      </div>

      <div className="sticky bottom-20 z-30 border-t border-ink-200 bg-paper/95 px-5 py-4 backdrop-blur">
        <Button fullWidth size="lg" onClick={() => navigate('/partner')}>
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
}

function EstimateRow({
  icon: Icon,
  label,
  value,
  highlight,
}: {
  icon: typeof Clock3;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border p-4 ${
        highlight ? 'border-brand-500 bg-brand-50' : 'border-ink-200 bg-white'
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          highlight ? 'bg-brand-500 text-white' : 'bg-ink-50 text-ink-600'
        }`}
      >
        <Icon size={16} />
      </div>
      <span className="flex-1 text-[13px] text-ink-600">{label}</span>
      <span className={`text-[16px] font-bold ${highlight ? 'text-brand-700' : 'text-ink-900'}`}>{value}</span>
    </div>
  );
}
