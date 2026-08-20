import * as THREE from 'three';
import { STLLoader } from 'three-stdlib';

export const MAX_STL_BYTES = 50 * 1024 * 1024; // 50 MB — safe because uploads use blob: URLs, not localStorage

export class STLParseError extends Error {}

export interface ParsedSTL {
  geometry: THREE.BufferGeometry;
  /** length(x) / width(y) / height(z), in millimetres — real, measured values. */
  dimensionsMm: { x: number; y: number; z: number };
  /** Real mesh volume, in cm³, computed from the actual triangles. */
  volumeCm3: number;
  triangleCount: number;
}

/** Signed-tetrahedron mesh volume (mm³), summed from the real triangle data. */
function computeMeshVolumeMm3(geometry: THREE.BufferGeometry): number {
  const pos = geometry.attributes.position as THREE.BufferAttribute | undefined;
  if (!pos) return 0;
  const index = geometry.index;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cross = new THREE.Vector3();
  const triCount = index ? index.count / 3 : pos.count / 3;

  let volume = 0;
  for (let i = 0; i < triCount; i++) {
    if (index) {
      a.fromBufferAttribute(pos, index.getX(i * 3));
      b.fromBufferAttribute(pos, index.getX(i * 3 + 1));
      c.fromBufferAttribute(pos, index.getX(i * 3 + 2));
    } else {
      a.fromBufferAttribute(pos, i * 3);
      b.fromBufferAttribute(pos, i * 3 + 1);
      c.fromBufferAttribute(pos, i * 3 + 2);
    }
    cross.crossVectors(b, c);
    volume += a.dot(cross) / 6;
  }
  return Math.abs(volume);
}

/**
 * Parses raw STL bytes into real geometry + measured dimensions/volume.
 * Throws STLParseError on anything that isn't a usable solid mesh — callers
 * must surface that as an error, never fall back to a placeholder shape.
 */
export function parseSTLBuffer(buffer: ArrayBuffer): ParsedSTL {
  let geometry: THREE.BufferGeometry;
  try {
    geometry = new STLLoader().parse(buffer);
  } catch {
    throw new STLParseError('Could not parse this file as STL.');
  }

  const position = geometry.attributes.position as THREE.BufferAttribute | undefined;
  const triangleCount = position ? (geometry.index ? geometry.index.count : position.count) / 3 : 0;

  if (!position || triangleCount < 4 || !Number.isFinite(triangleCount)) {
    throw new STLParseError('This STL file has no usable geometry.');
  }

  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const size = new THREE.Vector3();
  box.getSize(size);

  if (!Number.isFinite(size.x) || !Number.isFinite(size.y) || !Number.isFinite(size.z) || size.length() === 0) {
    throw new STLParseError('This STL file has invalid or degenerate geometry.');
  }

  const volumeMm3 = computeMeshVolumeMm3(geometry);
  geometry.computeVertexNormals();

  return {
    geometry,
    // record convention: x=length(three x), y=width/depth(three z), z=height(three y)
    dimensionsMm: { x: size.x, y: size.z, z: size.y },
    volumeCm3: volumeMm3 / 1000,
    triangleCount: Math.round(triangleCount),
  };
}

/** Fetches + parses an STL from any URL — a public asset path or a data:/blob: URL. */
export async function loadSTLFromUrl(url: string): Promise<ParsedSTL> {
  let buffer: ArrayBuffer;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    buffer = await res.arrayBuffer();
  } catch {
    throw new STLParseError('We couldn’t read this 3D file.');
  }
  return parseSTLBuffer(buffer);
}

export function isSTLFileName(fileName: string): boolean {
  return /\.stl$/i.test(fileName.trim());
}

/**
 * Converts an uploaded File to a blob: URL — cheap and unbounded in size, unlike a
 * base64 data: URL, since the bytes stay in browser memory rather than getting
 * serialized into localStorage (which has a ~5-10MB origin quota). The tradeoff:
 * a blob: URL is only valid for the current tab session and won't survive a page
 * reload, so an uploaded design needs re-uploading after a refresh. It's shared
 * as-is between the customer and seller views within that same session, which is
 * how the app's single-session role-switch demo works.
 */
export function fileToBlobURL(file: File): string {
  return URL.createObjectURL(file);
}

export function humanizeFileName(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '');
  return base
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Custom Design';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
