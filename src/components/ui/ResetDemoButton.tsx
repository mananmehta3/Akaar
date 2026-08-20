import { useState } from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';
import Button from './Button';

/** Wipes the persisted demo store and reloads to the login screen, fresh. */
function resetDemoData() {
  localStorage.removeItem('akaar-store-v2');
  localStorage.removeItem('akaar-store'); // pre-v2 key, in case it's still lingering
  window.location.href = '/login';
}

export default function ResetDemoButton({ className }: { className?: string }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className={`rounded-2xl border border-brand-200 bg-brand-50 p-4 ${className ?? ''}`}>
        <div className="flex items-start gap-2">
          <AlertTriangle size={15} className="mt-0.5 shrink-0 text-brand-600" />
          <div>
            <p className="text-[13px] font-semibold text-brand-700">Reset demo data?</p>
            <p className="mt-0.5 text-[12px] text-brand-600">
              This will delete the demo order/chat history and return the application to its initial state.
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Button variant="secondary" size="sm" fullWidth onClick={() => setConfirming(false)}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" fullWidth onClick={resetDemoData}>
            Reset Demo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className={`flex items-center justify-center gap-2 rounded-2xl border border-ink-200 py-3 text-[12.5px] font-medium text-ink-500 active:scale-[0.98] ${className ?? ''}`}
    >
      <RotateCcw size={13} /> Reset Demo
    </button>
  );
}
