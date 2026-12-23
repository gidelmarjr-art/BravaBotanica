import * as THREE from "three";

export const CAN_HEIGHT = 3.72;

const curve = (pts: [number, number][], n: number) =>
  new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal")
    .getPoints(n)
    .map((v) => new THREE.Vector2(Math.max(v.x, 0), v.y));

let shared: { body: THREE.BufferGeometry; metal: THREE.BufferGeometry[]; tab: THREE.BufferGeometry; hole: THREE.BufferGeometry } | null = null;

function geometries() {
  if (shared) return shared;
  // Parte impressa: do pé até o pescoço.
  const bodyPts = [
    ...curve([[0.8, 0.08], [0.88, 0.17], [0.97, 0.32], [1, 0.48]], 16),
    ...curve([[1, 0.6], [1, 1.8], [1, 3.0]], 10),
    ...curve([[1, 3.08], [0.985, 3.2], [0.93, 3.36], [0.855, 3.5], [0.825, 3.56]], 20),
  ];
  const body = new THREE.LatheGeometry(bodyPts, 128);
  const pos = body.attributes.position;
  const uv = body.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - 0.08) / 3.48);

  const rim = new THREE.LatheGeometry(
    curve([[0.825, 3.56], [0.815, 3.6], [0.85, 3.64], [0.86, 3.69], [0.835, 3.72], [0.8, 3.7], [0.785, 3.6], [0.76, 3.53], [0.72, 3.52], [0.69, 3.56], [0.4, 3.565], [0, 3.565]], 60),
    96,
  );
  const foot = new THREE.LatheGeometry(curve([[0, 0.26], [0.4, 0.2], [0.66, 0.06], [0.73, 0], [0.77, 0.02], [0.8, 0.08]], 24), 96);

  const tabShape = new THREE.Shape();
  tabShape.absellipse(0, 0, 0.17, 0.3, 0, Math.PI * 2);
  const finger = new THREE.Path();
  finger.absellipse(0, 0.12, 0.09, 0.1, 0, Math.PI * 2);
  tabShape.holes.push(finger);
  const tab = new THREE.ExtrudeGeometry(tabShape, { depth: 0.03, bevelSize: 0.015, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 24 });
  tab.rotateX(-Math.PI / 2);
  tab.translate(0, 3.585, -0.14);
  const hole = new THREE.TorusGeometry(0.25, 0.012, 8, 40);
  hole.rotateX(-Math.PI / 2);
  hole.translate(0, 3.568, 0.38);

  shared = { body, metal: [rim, foot], tab, hole };
  return shared;
}

export interface Can {
  group: THREE.Group;
  setLabel(map: THREE.Texture): void;
}

/** Lata de 355 ml, centrada na origem, com a frente virada para +z. */
export function createCan(map: THREE.Texture, normals: THREE.Texture): Can {
  const g = geometries();
  const normalMap = normals.clone();
  normalMap.repeat.set(3, 1.6);
  normalMap.needsUpdate = true;
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map,
    metalness: 0.45,
    roughness: 0.34,
    normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    clearcoat: 0.55,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.15,
  });
  const alu = new THREE.MeshStandardMaterial({ color: "#d3d7d8", metalness: 1, roughness: 0.24, side: THREE.DoubleSide });

  const inner = new THREE.Group();
  inner.add(new THREE.Mesh(g.body, bodyMat));
  for (const m of g.metal) inner.add(new THREE.Mesh(m, alu));
  inner.add(new THREE.Mesh(g.tab, alu), new THREE.Mesh(g.hole, alu));
  inner.position.y = -CAN_HEIGHT / 2;
  inner.rotation.y = Math.PI;
  const group = new THREE.Group();
  group.add(inner);
  return {
    group,
    setLabel(next) {
      bodyMat.map = next;
    },
  };
}

/** Estúdio com painéis de luz, usado como reflexo no alumínio. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#1b2420");
  const panel = (w: number, h: number, x: number, y: number, z: number, power: number, color = "#ffffff") => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(3, 12, -8, 1, 4, 9);
  panel(1.4, 12, 8.5, 1, 3, 11);
  panel(7, 7, 0, 10, 1, 5);
  panel(10, 5, 2, 3, 12, 1.1);
  panel(4, 10, 5, 0, -9, 3, "#dff3e2");
  panel(16, 16, 0, -9, 0, 0.35, "#a9c7ae");
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(scene, 0.02).texture;
  pmrem.dispose();
  return env;
}

export function addLights(scene: THREE.Scene) {
  const key = new THREE.DirectionalLight("#fff8ea", 2);
  key.position.set(-5, 6, 8);
  const rim = new THREE.DirectionalLight("#e6fff0", 1.3);
  rim.position.set(7, 3, -4);
  scene.add(key, rim, new THREE.HemisphereLight("#f4fff6", "#2a3a2e", 0.9));
}
