import { useNavigate } from 'react-router-dom';
import { useRef, useState } from 'react';
import { UploadCloud, Sparkles, Box as BoxIcon, AlertTriangle, Loader2 } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Badge from '../../components/ui/Badge';
import { DESIGNS } from '../../data/designs';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { fileToBlobURL, isSTLFileName, loadSTLFromUrl, humanizeFileName, formatBytes, MAX_STL_BYTES, STLParseError } from '../../lib/stl';
import type { Design } from '../../types';

export default function Upload() {
  const navigate = useNavigate();
  const setDesign = useAppStore((s) => s.setDesign);
  const addDesign = useAppStore((s) => s.addDesign);
  const currentUser = useAuthStore((s) => s.currentUser);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const goToDesign = (id: string) => {
    setDesign(id);
    navigate(`/design/${id}`);
  };

  const handleFileChosen: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setFileName(file.name);

    if (!isSTLFileName(file.name)) {
      setError('Unsupported format. Please upload a valid STL file.');
      setFileName(null);
      return;
    }
    if (file.size > MAX_STL_BYTES) {
      setError(`This file is too large (${formatBytes(file.size)}). Please upload an STL under ${formatBytes(MAX_STL_BYTES)}.`);
      setFileName(null);
      return;
    }

    setProcessing(true);
    try {
      const blobUrl = fileToBlobURL(file);
      const parsed = await loadSTLFromUrl(blobUrl);

      const design: Design = {
        id: `upload-${Date.now()}`,
        name: humanizeFileName(file.name),
        category: 'Prototypes',
        fileType: 'STL',
        fileName: file.name,
        fileSizeBytes: file.size,
        geometryUrl: blobUrl,
        dimensionsMm: parsed.dimensionsMm,
        volumeCm3: parsed.volumeCm3,
        accentColor: '#1E1B15',
        isDemo: false,
        uploadedBy: currentUser?.id,
        uploadedAt: Date.now(),
      };
      addDesign(design);
      navigate(`/design/${design.id}`);
    } catch (err) {
      setFileName(null);
      setError(
        err instanceof STLParseError
          ? 'We couldn’t read this 3D file. Please upload a valid STL file.'
          : 'Something went wrong reading that file. Please try again.'
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title="Upload your design" />

      <div className="flex-1 px-5 pb-8 pt-2">
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-400">Upload your own design</h2>
        <input ref={fileInputRef} type="file" accept=".stl" className="hidden" onChange={handleFileChosen} />

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={processing}
          className="mt-3 flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-ink-300 bg-ink-50 px-6 py-10 text-center active:scale-[0.99] disabled:opacity-70"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand-500 shadow-card">
            {processing ? <Loader2 size={24} className="animate-spin" /> : <UploadCloud size={26} />}
          </div>
          <div>
            <p className="text-[14.5px] font-semibold text-ink-900">
              {processing ? 'Reading your STL file…' : fileName ? fileName : 'Tap to upload your STL file'}
            </p>
            <p className="mt-1 text-[12.5px] text-ink-500">
              {processing ? 'Parsing geometry and calculating dimensions' : 'or drag and drop'}
            </p>
          </div>
        </button>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl bg-brand-50 px-3.5 py-3 text-[12.5px] text-brand-700">
            <AlertTriangle size={15} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-3 flex items-center justify-center gap-1.5">
          <Badge tone="neutral">STL files only</Badge>
          <Badge tone="neutral">Up to {formatBytes(MAX_STL_BYTES)}</Badge>
        </div>
        <p className="mt-2 text-center text-[11px] text-ink-400">
          Uploaded files stay available for this session — refreshing the page will need a re-upload.
        </p>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-ink-200" />
          <span className="text-[12px] font-medium text-ink-400">or</span>
          <div className="h-px flex-1 bg-ink-200" />
        </div>

        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-ink-400">Try demo design</h2>
        <p className="mt-1 text-[12px] text-ink-500">
          No file handy? Load a real, bundled STL and try the full journey.
        </p>

        <button
          onClick={() => goToDesign('desk-organizer')}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-brand-50 px-4 py-3.5 text-left active:scale-[0.99]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
            <Sparkles size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-brand-700">Try Demo Design</p>
            <p className="text-[12px] text-brand-600">Loads a real Desk Organizer STL instantly</p>
          </div>
        </button>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {DESIGNS.map((d) => (
            <button
              key={d.id}
              onClick={() => goToDesign(d.id)}
              className="flex flex-col items-start gap-2 rounded-2xl border border-ink-200 bg-white p-3.5 text-left active:scale-[0.98]"
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${d.accentColor}1A`, color: d.accentColor }}
              >
                <BoxIcon size={18} />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-ink-900">{d.name}</p>
                <p className="text-[11px] text-ink-500">
                  {d.fileType} · {d.category}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
