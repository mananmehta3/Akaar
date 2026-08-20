import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Printer, ArrowRight, AlertCircle } from 'lucide-react';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store/useAuthStore';
import { DEMO_CUSTOMER, DEMO_SELLER } from '../../data/demoAccounts';
import logo from '../../assets/logo-hero.png';
import type { UserRole } from '../../types';

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const continueAsRole = useAuthStore((s) => s.continueAsRole);
  const authError = useAuthStore((s) => s.authError);

  const [role, setRole] = useState<UserRole>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const goHome = (r: UserRole) => navigate(r === 'customer' ? '/' : '/partner', { replace: true });

  const handleLogin = () => {
    if (login(email, password)) goHome(role);
  };

  const handleContinue = (r: UserRole) => {
    continueAsRole(r);
    goHome(r);
  };

  const fillDemo = (r: UserRole) => {
    setRole(r);
    setEmail(r === 'customer' ? DEMO_CUSTOMER.email : DEMO_SELLER.email);
    setPassword('lilmohan123');
  };

  return (
    <div data-role={role} className="flex flex-1 flex-col overflow-y-auto px-6 pb-10 pt-12">
      <img src={logo} alt="Akaar" className="h-20 w-auto self-start" />

      <h1 className="mt-6 text-[25px] font-bold leading-tight text-ink-950">Welcome to Akaar</h1>
      <p className="mt-2 text-[14px] leading-relaxed text-ink-600">
        Turn designs into reality. Or turn your printer into income.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          onClick={() => fillDemo('customer')}
          className={`flex flex-col items-start gap-2.5 rounded-2xl border-2 p-4 text-left transition-colors ${
            role === 'customer' ? 'border-brand-500 bg-brand-50' : 'border-ink-200 bg-white'
          }`}
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full ${
              role === 'customer' ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-600'
            }`}
          >
            <User size={17} />
          </div>
          <div>
            <p className="text-[13.5px] font-bold text-ink-900">Customer</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-ink-500">I want to print a design</p>
          </div>
        </button>

        <button
          onClick={() => fillDemo('seller')}
          className={`flex flex-col items-start gap-2.5 rounded-2xl border-2 p-4 text-left transition-colors ${
            role === 'seller' ? 'border-brand-500 bg-brand-50' : 'border-ink-200 bg-white'
          }`}
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full ${
              role === 'seller' ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-600'
            }`}
          >
            <Printer size={17} />
          </div>
          <div>
            <p className="text-[13.5px] font-bold text-ink-900">Seller / Printer Partner</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-ink-500">I want to print designs and earn</p>
          </div>
        </button>
      </div>

      <div className="mt-6 space-y-3">
        <div>
          <p className="mb-1.5 text-[12.5px] font-semibold text-ink-700">Email</p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={role === 'customer' ? DEMO_CUSTOMER.email : DEMO_SELLER.email}
            className="h-12 w-full rounded-2xl border border-ink-200 bg-white px-4 text-[14px] outline-none focus:border-brand-400"
          />
        </div>
        <div>
          <p className="mb-1.5 text-[12.5px] font-semibold text-ink-700">Password</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="lilmohan123"
            className="h-12 w-full rounded-2xl border border-ink-200 bg-white px-4 text-[14px] outline-none focus:border-brand-400"
          />
        </div>
      </div>

      {authError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-brand-50 px-3.5 py-2.5 text-[12.5px] text-brand-700">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {authError}
        </div>
      )}

      <Button size="lg" fullWidth className="mt-5" iconRight={<ArrowRight size={16} />} onClick={handleLogin}>
        Log In
      </Button>

      <div className="mt-3 flex flex-col gap-2">
        <Button variant="outline" size="md" fullWidth onClick={() => handleContinue('customer')}>
          Continue as Customer
        </Button>
        <Button variant="outline" size="md" fullWidth onClick={() => handleContinue('seller')}>
          Continue as Seller
        </Button>
      </div>

      <div className="mt-8 rounded-2xl bg-ink-50 p-4">
        <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-400">Demo accounts</p>
        <div className="mt-2.5 space-y-2 text-[12.5px] text-ink-600">
          <p>
            <span className="font-semibold text-ink-800">Customer</span> — {DEMO_CUSTOMER.email} / lilmohan123
          </p>
          <p>
            <span className="font-semibold text-ink-800">Seller</span> — {DEMO_SELLER.email} / lilmohan123
          </p>
        </div>
      </div>
    </div>
  );
}
