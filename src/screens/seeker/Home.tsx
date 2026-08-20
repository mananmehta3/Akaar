import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  User,
  UploadCloud,
  Sparkles,
  CreditCard,
  FlaskConical,
  Gamepad2,
  Wrench,
  Gift,
  Cog,
  ArrowRight,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store/useAuthStore';
import logoMark from '../../assets/logo-mark.png';

const categories = [
  { label: 'Prototypes', icon: FlaskConical },
  { label: 'Miniatures', icon: Gamepad2 },
  { label: 'Replacement Parts', icon: Wrench },
  { label: 'Custom Gifts', icon: Gift },
  { label: 'Engineering Parts', icon: Cog },
];

export default function Home() {
  const navigate = useNavigate();
  const switchRole = useAuthStore((s) => s.switchRole);

  return (
    <div className="flex flex-1 flex-col pb-8">
      <header className="safe-top flex shrink-0 items-center justify-between px-5 pt-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink-50">
            <img src={logoMark} alt="" className="h-6 w-6 object-contain" />
          </div>
          <div className="leading-tight">
            <span className="block text-[16px] font-bold tracking-tight text-ink-950">Akaar</span>
            <span className="block text-[10px] font-medium text-ink-400">Customer</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="hidden items-center gap-1 rounded-full bg-ink-100 px-3 py-1.5 text-[12px] font-medium text-ink-600 min-[360px]:flex">
            <MapPin size={13} /> Koramangala
          </button>
          <button
            onClick={() => navigate('/profile')}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-100 text-ink-700"
            aria-label="Profile"
          >
            <User size={16} />
          </button>
        </div>
      </header>

      <section className="px-5 pt-7">
        <h1 className="text-[28px] font-bold leading-[1.15] tracking-tight text-ink-950">
          Have a 3D design?
          <br />
          We&rsquo;ll find the printer.
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-600">
          Upload your design, choose how you want it printed, and connect with trusted printers nearby.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <Button size="lg" fullWidth icon={<UploadCloud size={19} />} onClick={() => navigate('/upload')}>
            Print My Design
          </Button>
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            onClick={() => {
              switchRole();
              navigate('/partner/landing');
            }}
          >
            List My Printer
          </Button>
        </div>
      </section>

      <section className="mt-8 px-5">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-400">How it works</h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {[
            { icon: UploadCloud, title: 'Upload', copy: 'Upload your 3D design.' },
            { icon: Sparkles, title: 'Match', copy: 'Find compatible printers nearby.' },
            { icon: CreditCard, title: 'Print', copy: 'Choose, pay and track.' },
          ].map(({ icon: Icon, title, copy }, i) => (
            <div key={title} className="rounded-2xl border border-ink-200 bg-white p-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-500">
                <Icon size={15} />
              </div>
              <p className="mt-2 text-[12.5px] font-semibold text-ink-900">
                {i + 1}. {title}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-ink-500">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-400">Popular categories</h2>
        </div>
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {categories.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => navigate('/discover')}
              className="flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-ink-200 bg-white px-4 py-3.5 active:scale-[0.98]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-50 text-ink-700">
                <Icon size={17} />
              </div>
              <span className="whitespace-nowrap text-[11.5px] font-medium text-ink-700">{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-5 mt-8 overflow-hidden rounded-3xl bg-ink-950 p-5">
        <p className="text-[13px] font-semibold text-brand-300">Have an idle printer?</p>
        <h3 className="mt-1 text-[19px] font-bold leading-snug text-white">
          Earn from your unused printing capacity.
        </h3>
        <p className="mt-1.5 text-[13px] text-ink-300">
          Turn your idle 3D printer into earning capacity — accept jobs on your schedule.
        </p>
        <Button
          variant="primary"
          size="md"
          className="mt-4"
          iconRight={<ArrowRight size={16} />}
          onClick={() => {
            switchRole();
            navigate('/partner/landing');
          }}
        >
          Become a Printer Partner
        </Button>
      </section>
    </div>
  );
}
