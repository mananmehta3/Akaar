// Generates real, parseable binary STL files for the bundled demo designs.
// These are loaded through the exact same STLLoader code path as a user's
// own upload — there is no placeholder/fake geometry anywhere in the app.
import * as THREE from 'three';
import { STLExporter } from 'three-stdlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'public', 'models');

// Target real-world dimensions in millimetres, using the record convention
// x = length, y = width/depth, z = height (matches src/data/designs.ts).
const TARGETS = {
  'desk-organizer': { x: 124, y: 82, z: 61 },
  'phone-stand': { x: 95, y: 88, z: 70 },
  'mechanical-gear': { x: 65, y: 65, z: 18 },
  'miniature-figurine': { x: 32, y: 32, z: 74 },
  'mounting-bracket': { x: 100, y: 30, z: 45 },
};

function deskOrganizer() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial();
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 2.2), mat);
  base.position.set(0, 0.55, 0);
  g.add(base);
  for (const x of [-1.35, -0.4, 0.55, 1.35]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 2.2), mat);
    wall.position.set(x, 1.0, 0);
    g.add(wall);
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 0.16), mat);
  back.position.set(0, 1.0, -1.02);
  g.add(back);
  return g;
}

function phoneStand() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 2.0), mat);
  base.position.set(0, 0.15, 0);
  g.add(base);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 0.25), mat);
  back.position.set(0, 1.1, -0.7);
  back.rotation.set(-0.35, 0, 0);
  g.add(back);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.3), mat);
  lip.position.set(0, 0.42, 0.55);
  g.add(lip);
  return g;
}

function gear() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.5, 48), mat);
  g.add(core);
  const teethCount = 12;
  for (let i = 0; i < teethCount; i++) {
    const angle = (i / teethCount) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.3), mat);
    tooth.position.set(Math.cos(angle) * 1.68, 0, Math.sin(angle) * 1.68);
    tooth.rotation.set(0, -angle, 0);
    g.add(tooth);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.52, 32), mat);
  g.add(hub);
  g.rotation.set(Math.PI / 2, 0, 0);
  return g;
}

function figurine() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.24, 32), mat);
  base.position.set(0, 0.12, 0);
  g.add(base);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.1, 6, 12), mat);
  body.position.set(0, 1.05, 0);
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 24), mat);
  head.position.set(0, 2.05, 0);
  g.add(head);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.75, 6, 10), mat);
    arm.position.set(0.62 * side, 1.15, 0);
    arm.rotation.set(0, 0, side * 0.5);
    g.add(arm);
  }
  return g;
}

function bracket() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial();
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.4, 1.4), mat);
  base.position.set(0, 0.2, 0);
  g.add(base);
  const upright = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 1.4), mat);
  upright.position.set(-1.4, 1.1, 0);
  g.add(upright);
  for (const [x, y, z] of [
    [-1.1, 0.2, 0.4],
    [-1.1, 0.2, -0.4],
    [1.1, 0.2, 0.4],
    [1.1, 0.2, -0.4],
  ]) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 16), mat);
    hole.position.set(x, y, z);
    hole.rotation.set(Math.PI / 2, 0, 0);
    g.add(hole);
  }
  return g;
}

const BUILDERS = {
  'desk-organizer': deskOrganizer,
  'phone-stand': phoneStand,
  'mechanical-gear': gear,
  'miniature-figurine': figurine,
  'mounting-bracket': bracket,
};

for (const [id, build] of Object.entries(BUILDERS)) {
  const exporter = new STLExporter();

  // Build the shape (may carry its own internal rotation, e.g. the gear).
  const inner = build();
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  const size = new THREE.Vector3();
  box.getSize(size);

  const target = TARGETS[id];
  // record convention: x=length(three x), y=width/depth(three z), z=height(three y)
  const scaleX = target.x / size.x;
  const scaleY = target.z / size.y;
  const scaleZ = target.y / size.z;

  // Scale via an outer wrapper (identity rotation) so the scale factors map
  // directly onto world axes regardless of any rotation baked into `inner`.
  const scaled = new THREE.Group();
  scaled.add(inner);
  scaled.scale.set(scaleX, scaleY, scaleZ);
  scaled.updateMatrixWorld(true);

  // Re-center on the ground (min Y = 0) and on the X/Z origin, again via an
  // outer wrapper so the recentring offset is unambiguous.
  const box2 = new THREE.Box3().setFromObject(scaled);
  const center = new THREE.Vector3();
  box2.getCenter(center);

  const wrapper = new THREE.Group();
  wrapper.add(scaled);
  scaled.position.set(-center.x, -box2.min.y, -center.z);
  wrapper.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(wrapper);
  const finalSize = new THREE.Vector3();
  finalBox.getSize(finalSize);

  const dataView = exporter.parse(wrapper, { binary: true });
  const buffer = Buffer.from(dataView.buffer, dataView.byteOffset, dataView.byteLength);
  const outPath = path.join(outDir, `${id}.stl`);
  writeFileSync(outPath, buffer);
  console.log(
    `${id}: wrote ${outPath} (${(buffer.length / 1024).toFixed(1)} KB) — dims ${finalSize.x.toFixed(1)} x ${finalSize.z.toFixed(1)} x ${finalSize.y.toFixed(1)} mm (L x W x H)`
  );
}
