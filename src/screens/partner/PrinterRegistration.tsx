import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import Chip from '../../components/ui/Chip';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { DEFAULT_PLATFORM_COMMISSION } from '../../lib/pricing';
import type { PrinterType, Material, Printer } from '../../types';

const TYPES: PrinterType[] = ['FDM', 'SLA', 'Resin', 'SLS'];
const MATERIALS: Material[] = ['PLA', 'PETG', 'ABS', 'Resin'];
const COLORS = ['#1E1B15', '#FBFAF7', '#E4501E', '#3B6FE0', '#1F8A54', '#D69A1F'];
const AVAILABILITY = ['Available now', 'Today', 'Tomorrow'] as const;
const AVAILABILITY_MAP: Record<(typeof AVAILABILITY)[number], Printer['availability']> = {
  'Available now': 'available_now',
  Today: 'today',
  Tomorrow: 'tomorrow',
};
const PRICING_TIERS = [
  {
    key: 'budget',
    label: 'Budget-friendly',
    copy: 'Win more jobs with competitive pricing',
    machineRate: 550,
    materialRates: { PLA: 21, PETG: 26, ABS: 30, Resin: 45 } as Record<Material, number>,
    minimumOrderFee: 350,
  },
  {
    key: 'standard',
    label: 'Standard',
    copy: 'Balanced pricing matched to nearby partners',
    machineRate: 800,
    materialRates: { PLA: 25, PETG: 30, ABS: 35, Resin: 50 } as Record<Material, number>,
    minimumOrderFee: 500,
  },
  {
    key: 'premium',
    label: 'Premium',
    copy: 'Higher price for high-detail, reliable work',
    machineRate: 1050,
    materialRates: { PLA: 29, PETG: 34, ABS: 39, Resin: 58 } as Record<Material, number>,
    minimumOrderFee: 600,
  },
] as const;

export default function PrinterRegistration() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const addPrinter = useAppStore((s) => s.addPrinter);

  const [model, setModel] = useState('');
  const [type, setType] = useState<PrinterType>('FDM');
  const [volume, setVolume] = useState({ x: 220, y: 220, z: 250 });
  const [materials, setMaterials] = useState<Material[]>(['PLA']);
  const [colors, setColors] = useState<string[]>(['#1E1B15', '#FBFAF7']);
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState<(typeof AVAILABILITY)[number]>('Available now');
  const [pricingKey, setPricingKey] = useState<(typeof PRICING_TIERS)[number]['key']>('standard');

  const toggle = <T,>(arr: T[], val: T, setter: (v: T[]) => void) =>
    setter(arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val]);

  const canSubmit = model.trim().length > 1 && materials.length > 0 && location.trim().length > 1;
  const tier = PRICING_TIERS.find((t) => t.key === pricingKey)!;

  const handleSubmit = () => {
    if (!currentUser) return;
    const id = `printer-${Date.now()}`;
    const newPrinter: Printer = {
      id,
      sellerId: currentUser.id,
      partnerName: `${currentUser.name.split(' ')[0]}'s ${model}`,
      ownerName: currentUser.name,
      avatarColor: colors[0] ?? '#E4501E',
      model,
      type,
      buildVolumeMm: volume,
      materials,
      colors,
      distanceKm: 2.0,
      rating: 0,
      completedPrints: 0,
      onTimePct: 100,
      verified: false,
      availability: AVAILABILITY_MAP[availability],
      status: 'available',
      machineRate: tier.machineRate,
      materialRates: tier.materialRates,
      platformCommission: DEFAULT_PLATFORM_COMMISSION,
      minimumOrderFee: tier.minimumOrderFee,
      speedFactor: 1,
      baseTurnaroundHours: 24,
      deliverySupported: true,
      pickupSupported: true,
      locationArea: location,
      reviews: [],
      previousPrints: [],
      bio: `New printer partner offering ${materials.join(', ')} printing on a ${model}.`,
    };
    addPrinter(newPrinter);
    navigate('/partner/earnings-estimate', { state: { model, pricing: tier.key } });
  };

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title="List My Printer" subtitle="Takes about a minute" />

      <div className="flex-1 space-y-5 px-5 pb-10 pt-3">
        <Field label="Printer model">
          <input
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="e.g. Bambu Lab P1S"
            className="h-12 w-full rounded-2xl border border-ink-200 bg-white px-4 text-[14px] outline-none focus:border-brand-400"
          />
        </Field>

        <Field label="Printer type">
          <div className="grid grid-cols-4 gap-2">
            {TYPES.map((t) => (
              <Chip key={t} label={t} active={type === t} onClick={() => setType(t)} />
            ))}
          </div>
        </Field>

        <Field label="Build volume (mm)">
          <div className="flex items-center gap-2">
            {(['x', 'y', 'z'] as const).map((axis) => (
              <input
                key={axis}
                type="number"
                value={volume[axis]}
                onChange={(e) => setVolume((v) => ({ ...v, [axis]: Number(e.target.value) }))}
                className="h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-center text-[13px] outline-none focus:border-brand-400"
              />
            ))}
          </div>
        </Field>

        <Field label="Available materials">
          <div className="grid grid-cols-4 gap-2">
            {MATERIALS.map((m) => (
              <Chip key={m} label={m} active={materials.includes(m)} onClick={() => toggle(materials, m, setMaterials)} />
            ))}
          </div>
        </Field>

        <Field label="Available colours">
          <div className="flex flex-wrap gap-2.5">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => toggle(colors, c, setColors)}
                className="h-9 w-9 rounded-full border-2 transition-transform active:scale-95"
                style={{ backgroundColor: c, borderColor: colors.includes(c) ? 'var(--color-brand-500)' : 'var(--color-ink-200)' }}
              />
            ))}
          </div>
        </Field>

        <Field label="Location">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Koramangala, Bengaluru"
            className="h-12 w-full rounded-2xl border border-ink-200 bg-white px-4 text-[14px] outline-none focus:border-brand-400"
          />
        </Field>

        <Field label="Availability">
          <div className="grid grid-cols-3 gap-2">
            {AVAILABILITY.map((a) => (
              <Chip key={a} label={a} active={availability === a} onClick={() => setAvailability(a)} />
            ))}
          </div>
        </Field>

        <Field label="Pricing preference">
          <div className="mb-2.5 flex items-start gap-2 rounded-2xl bg-ink-50 px-3.5 py-3 text-[11.5px] text-ink-500">
            <Info size={14} className="mt-0.5 shrink-0" />
            We suggest pricing based on similar printers nearby — you don&rsquo;t need to calculate it yourself.
          </div>
          <div className="space-y-2">
            {PRICING_TIERS.map((t) => (
              <button
                key={t.key}
                onClick={() => setPricingKey(t.key)}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left ${
                  pricingKey === t.key ? 'border-brand-500 bg-brand-50' : 'border-ink-200 bg-white'
                }`}
              >
                <div>
                  <p className="text-[13px] font-semibold text-ink-900">{t.label}</p>
                  <p className="text-[11.5px] text-ink-500">{t.copy}</p>
                  <p className="mt-0.5 text-[11px] text-ink-400">
                    ₹{t.machineRate}/hr machine · ₹{t.materialRates.PLA}/g PLA
                  </p>
                </div>
                <div
                  className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                    pricingKey === t.key ? 'border-brand-500 bg-brand-500' : 'border-ink-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </Field>
      </div>

      <div className="sticky bottom-20 z-30 border-t border-ink-200 bg-paper/95 px-5 py-4 backdrop-blur">
        <Button fullWidth size="lg" disabled={!canSubmit} onClick={handleSubmit}>
          List My Printer
        </Button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[12.5px] font-semibold text-ink-700">{label}</p>
      {children}
    </div>
  );
}
