import { useNavigate } from 'react-router-dom';
import { ArrowRight, Wallet, CalendarClock, Star, ShieldCheck } from 'lucide-react';
import Button from '../../components/ui/Button';

export default function PartnerLanding() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-1 flex-col">
      <div className="relative shrink-0 overflow-hidden bg-ink-950 px-5 pb-8 pt-14">
        <p className="text-[13px] font-semibold text-brand-300">Own a 3D printer?</p>
        <h1 className="mt-1.5 text-[27px] font-bold leading-[1.15] text-white">
          Turn idle hours into income.
        </h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-300">
          List your printer, set your availability, and start earning from customers who need designs printed —
          on your schedule.
        </p>
        <div className="mt-5 flex flex-col gap-2.5">
          <Button size="lg" iconRight={<ArrowRight size={17} />} onClick={() => navigate('/partner')}>
            Go to Dashboard
          </Button>
          <Button size="md" variant="secondary" onClick={() => navigate('/partner/register')}>
            List Another Printer
          </Button>
        </div>
      </div>

      <div className="flex-1 px-5 py-6">
        <div className="space-y-3">
          {[
            { icon: Wallet, title: 'Clear earning estimates', copy: 'Know what a job pays before you accept it — no surprises.' },
            { icon: CalendarClock, title: 'You control availability', copy: 'Print when it suits you. Pause anytime.' },
            { icon: Star, title: 'Build your reputation', copy: 'Ratings and completed prints help you win more jobs.' },
            { icon: ShieldCheck, title: 'Verified & protected', copy: 'Akaar handles discovery, payment and disputes.' },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-start gap-3 rounded-2xl border border-ink-200 bg-white p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500">
                <Icon size={16} />
              </div>
              <div>
                <p className="text-[13.5px] font-semibold text-ink-900">{title}</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-500">{copy}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-brand-50 p-4 text-center">
          <p className="text-[12.5px] text-brand-700">
            Printer partners on Akaar earn an average of <span className="font-bold">₹65,000/month</span> from
            otherwise idle capacity.
          </p>
        </div>
      </div>
    </div>
  );
}
