import { Suspense, useCallback, useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Center } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { loadSTLFromUrl, STLParseError } from '../../lib/stl';

export interface ModelViewerHandle {
  reset: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

interface ModelViewerProps {
  /** URL to a real STL file — a public asset path or a data:/blob: URL. Never a placeholder. */
  geometryUrl: string;
  color?: string;
  interactive?: boolean;
  autoRotate?: boolean;
  className?: string;
  onLoaded?: (info: { triangleCount: number }) => void;
  onError?: (message: string) => void;
}

interface FitRequest {
  radius: number;
  nonce: number;
}

/** Lives inside the Canvas: frames the camera around the model once it's centered + measured. */
function CameraRig({
  controlsRef,
  fitRequest,
  zoomRequestRef,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  fitRequest: FitRequest | null;
  zoomRequestRef: React.MutableRefObject<'in' | 'out' | null>;
}) {
  const { camera } = useThree();

  useEffect(() => {
    if (!fitRequest || !controlsRef.current) return;
    const controls = controlsRef.current;
    const { radius } = fitRequest;
    const halfFovRad = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2);
    const distance = (radius / Math.sin(halfFovRad)) * 1.15;
    const dir = new THREE.Vector3(1, 0.82, 1).normalize();
    camera.position.copy(dir.multiplyScalar(Math.max(distance, 0.05)));
    controls.target.set(0, 0, 0);
    controls.minDistance = Math.max(distance * 0.12, 0.02);
    controls.maxDistance = distance * 6;
    controls.update();
    controls.saveState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitRequest?.nonce]);

  useEffect(() => {
    const id = setInterval(() => {
      if (!zoomRequestRef.current || !controlsRef.current) return;
      const controls = controlsRef.current;
      const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
      const dist = dir.length();
      const factor = zoomRequestRef.current === 'in' ? 0.85 : 1.18;
      const nextDist = THREE.MathUtils.clamp(dist * factor, controls.minDistance, controls.maxDistance);
      dir.setLength(nextDist);
      camera.position.copy(controls.target).add(dir);
      controls.update();
    }, 16);
    return () => clearInterval(id);
  }, [camera, controlsRef, zoomRequestRef]);

  return null;
}

function StlMesh({
  geometryUrl,
  color,
  onLoaded,
  onError,
  onCentered,
}: {
  geometryUrl: string;
  color: string;
  onLoaded?: (info: { triangleCount: number }) => void;
  onError?: (message: string) => void;
  onCentered?: (radius: number) => void;
}) {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    let cancelled = false;
    setGeometry(null);
    loadSTLFromUrl(geometryUrl)
      .then((parsed) => {
        if (cancelled) return;
        setGeometry(parsed.geometry);
        onLoaded?.({ triangleCount: parsed.triangleCount });
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof STLParseError
            ? err.message
            : 'We couldn’t read this 3D file. Please upload a valid STL file.';
        onError?.(message);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometryUrl]);

  // Stable reference: drei's <Center> re-runs its fit effect whenever onCentered's
  // identity changes, so an inline arrow here would re-fire every render and, since
  // it calls back into setState, spin forever — this starves React's scheduler badly
  // enough that it can even block unrelated route transitions elsewhere in the app.
  const handleCentered = useCallback(
    ({ boundingSphere }: { boundingSphere: THREE.Sphere }) => onCentered?.(boundingSphere.radius),
    [onCentered]
  );

  if (!geometry) return null;

  return (
    <Center cacheKey={geometryUrl} onCentered={handleCentered}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
    </Center>
  );
}

const ModelViewer = forwardRef<ModelViewerHandle, ModelViewerProps>(
  ({ geometryUrl, color = '#1E1B15', interactive = true, autoRotate = false, className, onLoaded, onError }, ref) => {
    const controlsRef = useRef<OrbitControlsImpl | null>(null);
    const zoomRequestRef = useRef<'in' | 'out' | null>(null);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [errorMessage, setErrorMessage] = useState('');
    const [fitRequest, setFitRequest] = useState<FitRequest | null>(null);
    const fitNonce = useRef(0);

    useEffect(() => {
      setStatus('loading');
    }, [geometryUrl]);

    useImperativeHandle(ref, () => ({
      reset: () => controlsRef.current?.reset(),
      zoomIn: () => {
        zoomRequestRef.current = 'in';
        setTimeout(() => (zoomRequestRef.current = null), 120);
      },
      zoomOut: () => {
        zoomRequestRef.current = 'out';
        setTimeout(() => (zoomRequestRef.current = null), 120);
      },
    }));

    const handleLoaded = useCallback(
      (info: { triangleCount: number }) => {
        setStatus('ready');
        onLoaded?.(info);
      },
      [onLoaded]
    );
    const handleError = useCallback(
      (msg: string) => {
        setStatus('error');
        setErrorMessage(msg);
        onError?.(msg);
      },
      [onError]
    );
    const handleCentered = useCallback((radius: number) => {
      fitNonce.current += 1;
      setFitRequest({ radius, nonce: fitNonce.current });
    }, []);

    return (
      <div className={`relative ${className ?? ''}`}>
        <Canvas
          shadows
          camera={{ position: [3.2, 2.6, 3.6], fov: 38 }}
          gl={{ antialias: true, preserveDrawingBuffer: true }}
          dpr={[1, 1.8]}
        >
          <color attach="background" args={['#F7F3EA']} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 6, 3]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
          <directionalLight position={[-4, 2, -3]} intensity={0.35} />
          <Suspense fallback={null}>
            <StlMesh
              geometryUrl={geometryUrl}
              color={color}
              onLoaded={handleLoaded}
              onError={handleError}
              onCentered={handleCentered}
            />
            <ContactShadows position={[0, -1.4, 0]} opacity={0.35} scale={12} blur={2.2} far={5} />
          </Suspense>
          <OrbitControls
            ref={controlsRef}
            enablePan={interactive}
            enableZoom={interactive}
            enableRotate={interactive}
            autoRotate={autoRotate}
            autoRotateSpeed={1.6}
            makeDefault
          />
          <CameraRig controlsRef={controlsRef} fitRequest={fitRequest} zoomRequestRef={zoomRequestRef} />
        </Canvas>

        {status === 'loading' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink-50/70">
            <Loader2 size={22} className="animate-spin text-ink-400" />
          </div>
        )}
        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink-50 px-6 text-center">
            <AlertTriangle size={22} className="text-brand-500" />
            <p className="text-[12.5px] font-medium text-ink-600">{errorMessage}</p>
          </div>
        )}
      </div>
    );
  }
);

ModelViewer.displayName = 'ModelViewer';
export default ModelViewer;
