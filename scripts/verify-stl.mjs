import * as THREE from 'three';
import { STLLoader } from 'three-stdlib';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(__dirname, '..', 'public', 'models');

function meshVolumeMm3(geometry) {
  const pos = geometry.attributes.position;
  const index = geometry.index;
  let vol = 0;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const triCount = index ? index.count / 3 : pos.count / 3;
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
    vol += a.dot(b.clone().cross(c)) / 6;
  }
  return Math.abs(vol);
}

for (const file of ['desk-organizer', 'phone-stand', 'mechanical-gear', 'miniature-figurine', 'mounting-bracket']) {
  const buf = readFileSync(path.join(dir, `${file}.stl`));
  const geometry = new STLLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  geometry.computeBoundingBox();
  const size = new THREE.Vector3();
  geometry.boundingBox.getSize(size);
  const volMm3 = meshVolumeMm3(geometry);
  console.log(
    `${file}: dims ${size.x.toFixed(1)} x ${size.z.toFixed(1)} x ${size.y.toFixed(1)} mm, volume ${(volMm3 / 1000).toFixed(2)} cm3, triangles ${(geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3}`
  );
}
