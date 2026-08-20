import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box as BoxIcon, MoreVertical, Plus, Boxes, Pencil, Trash2, Lock, X } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Button from '../../components/ui/Button';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import type { Design } from '../../types';

type SheetMode = 'menu' | 'rename' | 'delete';

export default function MyDesigns() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const designs = useAppStore((s) => s.designs);
  const orders = useAppStore((s) => s.orders);
  const setDesign = useAppStore((s) => s.setDesign);
  const renameDesign = useAppStore((s) => s.renameDesign);
  const deleteDesign = useAppStore((s) => s.deleteDesign);

  const myDesigns = designs.filter((d) => !d.isDemo && d.uploadedBy === currentUser?.id);

  const [active, setActive] = useState<Design | null>(null);
  const [mode, setMode] = useState<SheetMode>('menu');
  const [renameValue, setRenameValue] = useState('');

  const isUsedInOrder = (designId: string) => orders.some((o) => o.designId === designId);

  const openDesign = (id: string) => {
    setDesign(id);
    navigate(`/design/${id}`);
  };

  const openMenu = (d: Design) => {
    setActive(d);
    setMode('menu');
    setRenameValue(d.name);
  };
  const closeSheet = () => setActive(null);

  const confirmRename = () => {
    if (!active) return;
    renameDesign(active.id, renameValue);
    closeSheet();
  };
  const confirmDelete = () => {
    if (!active) return;
    deleteDesign(active.id);
    closeSheet();
  };

  return (
    <div className="relative flex flex-1 flex-col">
      <FlowHeader title="My Designs" subtitle={`${myDesigns.length} uploaded`} />

      <div className="flex-1 px-5 pb-8 pt-4">
        <Button fullWidth icon={<Plus size={16} />} onClick={() => navigate('/upload')}>
          Upload New Design
        </Button>

        {myDesigns.length === 0 ? (
          <div className="mt-10 flex flex-col items-center gap-2 text-center">
            <Boxes size={30} className="text-ink-300" />
            <p className="text-[13px] font-semibold text-ink-800">No uploads yet</p>
            <p className="text-[12px] text-ink-500">Designs you upload will show up here.</p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {myDesigns.map((d) => (
              <div key={d.id} className="relative rounded-2xl border border-ink-200 bg-white p-3.5">
                <button
                  onClick={() => openDesign(d.id)}
                  className="flex w-full flex-col items-start gap-2 text-left active:scale-[0.98]"
                >
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${d.accentColor}1A`, color: d.accentColor }}
                  >
                    <BoxIcon size={18} />
                  </div>
                  <div className="min-w-0 w-full pr-5">
                    <p className="truncate text-[13px] font-semibold text-ink-900">{d.name}</p>
                    <p className="truncate text-[11px] text-ink-500">{d.fileName}</p>
                  </div>
                </button>
                <button
                  onClick={() => openMenu(d)}
                  aria-label={`Options for ${d.name}`}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full text-ink-400 active:scale-95 active:bg-ink-100"
                >
                  <MoreVertical size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {active && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end bg-ink-950/40">
          <button aria-label="Close" className="flex-1" onClick={closeSheet} />
          <div className="safe-bottom rounded-t-3xl bg-paper p-5">
            {mode === 'menu' && (
              <>
                <div className="mb-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold text-ink-950">{active.name}</p>
                    <p className="truncate text-[11.5px] text-ink-500">{active.fileName}</p>
                  </div>
                  <button
                    onClick={closeSheet}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-600 active:scale-95"
                    aria-label="Close"
                  >
                    <X size={15} />
                  </button>
                </div>

                <button
                  onClick={() => setMode('rename')}
                  className="flex w-full items-center gap-3 rounded-2xl px-2 py-3 text-left active:bg-ink-50"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-ink-600">
                    <Pencil size={15} />
                  </span>
                  <span className="text-[13.5px] font-medium text-ink-800">Rename</span>
                </button>

                {isUsedInOrder(active.id) ? (
                  <div className="flex items-start gap-3 rounded-2xl px-2 py-3 opacity-60">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-500">
                      <Lock size={14} />
                    </span>
                    <div>
                      <p className="text-[13.5px] font-medium text-ink-600">Can&rsquo;t delete</p>
                      <p className="text-[11.5px] text-ink-500">This design is used in an existing order.</p>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setMode('delete')}
                    className="flex w-full items-center gap-3 rounded-2xl px-2 py-3 text-left active:bg-brand-50"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <Trash2 size={15} />
                    </span>
                    <span className="text-[13.5px] font-medium text-brand-600">Delete</span>
                  </button>
                )}
              </>
            )}

            {mode === 'rename' && (
              <>
                <p className="mb-3 text-[14px] font-bold text-ink-950">Rename design</p>
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && confirmRename()}
                  className="h-12 w-full rounded-2xl border border-ink-200 bg-white px-4 text-[14px] outline-none focus:border-brand-400"
                />
                <div className="mt-3 flex gap-2.5">
                  <Button variant="secondary" fullWidth onClick={closeSheet}>
                    Cancel
                  </Button>
                  <Button fullWidth disabled={!renameValue.trim()} onClick={confirmRename}>
                    Save
                  </Button>
                </div>
              </>
            )}

            {mode === 'delete' && (
              <>
                <p className="text-[14px] font-bold text-ink-950">Delete this design?</p>
                <p className="mt-1 text-[12.5px] text-ink-500">
                  &ldquo;{active.name}&rdquo; will be removed from My Designs. This can&rsquo;t be undone.
                </p>
                <div className="mt-4 flex gap-2.5">
                  <Button variant="secondary" fullWidth onClick={closeSheet}>
                    Cancel
                  </Button>
                  <Button fullWidth onClick={confirmDelete}>
                    Delete
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
