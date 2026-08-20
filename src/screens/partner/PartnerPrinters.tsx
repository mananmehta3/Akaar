import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer as PrinterIcon, Plus, Info } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../../components/ui/Button';
import { StatusPill } from './PartnerDashboard';
import type { Material, Printer, PrinterStatus } from '../../types';

const STATUSES: PrinterStatus[] = ['available', 'printing', 'offline'];

export default function PartnerPrinters() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const printers = useAppStore((s) => s.printers);
  const updatePrinter = useAppStore((s) => s.updatePrinter);

  const myPrinters = printers.filter((p) => p.sellerId === currentUser?.id);

  return (
    <div className="flex flex-1 flex-col pb-10">
      <header className="safe-top shrink-0 px-5 pb-2 pt-6">
        <h1 className="text-[22px] font-bold text-ink-950">My Printers</h1>
        <p className="mt-0.5 text-[13px] text-ink-500">Set your status and pricing — changes apply to every future job instantly.</p>
      </header>

      <div className="mt-3 flex-1 space-y-4 px-5">
        {myPrinters.map((p) => (
          <PrinterSettingsCard key={p.id} printer={p} onChange={(partial) => updatePrinter(p.id, partial)} />
        ))}

        <Button variant="outline" fullWidth icon={<Plus size={16} />} onClick={() => navigate('/partner/register')}>
          List Another Printer
        </Button>
      </div>
    </div>
  );
}

function PrinterSettingsCard({ printer, onChange }: { printer: Printer; onChange: (partial: Partial<Printer>) => void }) {
  return (
    <div className="rounded-2xl border border-ink-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-50 text-ink-600">
          <PrinterIcon size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-semibold text-ink-900">{printer.model}</p>
          <p className="text-[11.5px] text-ink-500">{printer.type} printer</p>
        </div>
        <StatusPill status={printer.status} />
      </div>

      <div className="mt-3.5 flex gap-2 border-t border-ink-100 pt-3.5">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => onChange({ status: s })}
            className={`flex-1 rounded-xl py-2 text-[11.5px] font-medium capitalize ${
              printer.status === s ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-600'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mt-4 border-t border-ink-100 pt-4">
        <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-wide text-ink-400">Pricing settings</p>

        <FieldRow label="Machine rate (₹/hour)">
          <NumberInput
            value={printer.machineRate}
            onChange={(v) => onChange({ machineRate: v })}
            prefix="₹"
          />
        </FieldRow>

        <p className="mb-1.5 mt-3 text-[12px] font-semibold text-ink-700">Material rates (₹/gram)</p>
        <div className="grid grid-cols-2 gap-2">
          {printer.materials.map((m) => (
            <MaterialRateInput
              key={m}
              material={m}
              value={printer.materialRates[m]}
              onChange={(v) => onChange({ materialRates: { ...printer.materialRates, [m]: v } })}
            />
          ))}
        </div>

        <FieldRow label="Platform commission (%)" className="mt-3">
          <NumberInput
            value={Math.round(printer.platformCommission * 100)}
            onChange={(v) => onChange({ platformCommission: v / 100 })}
            suffix="%"
          />
        </FieldRow>

        <FieldRow label="Minimum order fee (₹)" className="mt-2">
          <NumberInput value={printer.minimumOrderFee} onChange={(v) => onChange({ minimumOrderFee: v })} prefix="₹" />
        </FieldRow>

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-ink-50 px-3 py-2.5 text-[11px] text-ink-500">
          <Info size={13} className="mt-0.5 shrink-0" />
          Every future price quote — for every customer — uses these numbers immediately.
        </div>
      </div>
    </div>
  );
}

function FieldRow({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className ?? ''}`}>
      <span className="text-[12.5px] text-ink-600">{label}</span>
      {children}
    </div>
  );
}

function NumberInput({
  value,
  onChange,
  prefix,
  suffix,
}: {
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div className="flex w-28 items-center gap-1 rounded-xl border border-ink-200 bg-white px-2.5 py-1.5">
      {prefix && <span className="text-[12px] text-ink-400">{prefix}</span>}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full min-w-0 bg-transparent text-right text-[13px] font-semibold text-ink-900 outline-none"
      />
      {suffix && <span className="text-[12px] text-ink-400">{suffix}</span>}
    </div>
  );
}

function MaterialRateInput({
  material,
  value,
  onChange,
}: {
  material: Material;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-ink-200 px-2.5 py-1.5">
      <span className="text-[12px] font-medium text-ink-600">{material}</span>
      <div className="flex items-center gap-1">
        <span className="text-[11.5px] text-ink-400">₹</span>
        <input
          type="number"
          step="0.1"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-12 bg-transparent text-right text-[13px] font-semibold text-ink-900 outline-none"
        />
      </div>
    </div>
  );
}
