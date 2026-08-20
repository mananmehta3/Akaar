import { useNavigate } from 'react-router-dom';
import { ChevronRight, Star, Repeat, Printer as PrinterIcon, CreditCard, HelpCircle, User, LogOut } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import ResetDemoButton from '../../components/ui/ResetDemoButton';

export default function PartnerProfile() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const switchRole = useAuthStore((s) => s.switchRole);
  const logout = useAuthStore((s) => s.logout);
  const printers = useAppStore((s) => s.printers).filter((p) => p.sellerId === currentUser?.id);

  const completedPrints = printers.reduce((sum, p) => sum + p.completedPrints, 0);
  const avgRating = printers.length ? printers.reduce((sum, p) => sum + p.rating, 0) / printers.length : 0;

  return (
    <div className="flex flex-1 flex-col pb-8">
      <header className="safe-top shrink-0 px-5 pb-2 pt-6">
        <h1 className="text-[22px] font-bold text-ink-950">Profile</h1>
      </header>

      <div className="mt-3 flex items-center gap-3.5 px-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-white">
          <User size={26} />
        </div>
        <div>
          <p className="text-[16px] font-bold text-ink-950">{currentUser?.name}</p>
          <p className="text-[12.5px] text-ink-500">Printer Partner · {currentUser?.email}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 px-5">
        <div className="rounded-2xl border border-ink-200 bg-white p-3.5 text-center">
          <p className="text-[18px] font-bold text-ink-950">{completedPrints}</p>
          <p className="text-[11px] text-ink-500">Completed prints</p>
        </div>
        <div className="rounded-2xl border border-ink-200 bg-white p-3.5 text-center">
          <p className="flex items-center justify-center gap-1 text-[18px] font-bold text-ink-950">
            {avgRating.toFixed(1)} <Star size={13} className="fill-amber-500 text-amber-500" />
          </p>
          <p className="text-[11px] text-ink-500">Rating</p>
        </div>
      </div>

      <div className="mt-6 px-5">
        <MenuRow icon={PrinterIcon} label="My Printers & Pricing" onClick={() => navigate('/partner/printers')} />
        <MenuRow icon={CreditCard} label="Payouts & Bank Details" onClick={() => {}} />
        <MenuRow icon={HelpCircle} label="Help & Support" onClick={() => {}} />
      </div>

      <div className="mx-5 mt-6 overflow-hidden rounded-3xl bg-ink-950 p-5">
        <p className="text-[13px] font-semibold text-brand-300">Switch account</p>
        <h3 className="mt-1 text-[16px] font-bold text-white">Back to finding printers</h3>
        <button
          onClick={() => {
            switchRole();
            navigate('/');
          }}
          className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3 text-[13.5px] font-semibold text-ink-950 active:scale-[0.98]"
        >
          <Repeat size={15} /> Continue as Customer
        </button>
      </div>

      <div className="mx-5 mt-5 space-y-2.5">
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-ink-200 py-3 text-[12.5px] font-medium text-ink-500 active:scale-[0.98]"
        >
          <LogOut size={13} /> Log out
        </button>
        <ResetDemoButton className="w-full" />
      </div>
    </div>
  );
}

function MenuRow({ icon: Icon, label, onClick }: { icon: typeof PrinterIcon; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 border-b border-ink-100 py-3.5 text-left last:border-0"
    >
      <Icon size={17} className="text-ink-500" />
      <span className="flex-1 text-[13.5px] font-medium text-ink-800">{label}</span>
      <ChevronRight size={16} className="text-ink-300" />
    </button>
  );
}
