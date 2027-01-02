import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type ScreenRect = {
  left: number;
  top: number;
  width: number;
  height: number;
  canvasWidth: number;
};

export function desk(
  canvas: HTMLCanvasElement,
  onTargetBounds: (bounds: ScreenRect) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6, 6, 5, -5, 0.1, 100);
  camera.position.set(4, 7, 16);
  camera.lookAt(0, 2, 0);
  const key = new T.DirectionalLight(0xfff3df, 2.15);
  key.position.set(-3, 12, 4);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 7;
  key.shadow.normalBias = 0.015;
  scene.add(key, new T.HemisphereLight(0xffffff, 0xffebd3, 1.8));
  const ground = new T.Mesh(
    new T.PlaneGeometry(40, 40),
    new T.ShadowMaterial({ opacity: 0.12 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const styles = getComputedStyle(canvas);
  const material = (name: string) =>
    styles.getPropertyValue("--lab-material-" + name).trim();
  const [green, wood, ivory, pink, mint, blush] = [
    "forest",
    "maple",
    "ivory",
    "berry",
    "mint",
    "blush",
  ].map(material);
  const ink = "#123c31";
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    r = 0.05,
  ) {
    const obj = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, 3, r),
      new T.MeshStandardMaterial({ color }),
    );
    obj.position.set(x, y, z);
    obj.receiveShadow = obj.castShadow = true;
    scene.add(obj);
    return obj;
  }
  // Text stays legible at different zoom levels.
  function label(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: string,
  ) {
    const surface = document.createElement("canvas");
    surface.width = 1024;
    surface.height = Math.round((1024 * h) / w);
    const ctx = surface.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.font = "bold " + surface.height * 0.78 + "px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 512, surface.height * 0.5, 1000);
    const map = new T.CanvasTexture(surface);
    map.colorSpace = T.SRGBColorSpace;
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true }),
    );
    plane.position.set(x, y, z);
    scene.add(plane);
  }
  for (const x of [-3.65, 3.65])
    for (const z of [-1.52, 1.52]) {
      box(x, 1, z, 0.28, 2, 0.28, green);
      box(x, 0.09, z, 0.3, 0.18, 0.3, ink);
    }
  box(0, 1.85, 0, 8, 0.26, 3.7, green);
  box(0, 2.08, 0, 8.6, 0.36, 4.3, wood, 0.14);
  box(-1.15, 2.34, -0.64, 1.7, 0.16, 0.94, ivory);
  box(-1.15, 2.67, -0.64, 0.43, 0.7, 0.32, green);
  box(-1.15, 3.97, -0.65, 3.85, 2.59, 0.59, ivory, 0.21);
  box(-1.15, 4.06, -0.35, 3.54, 2.05, 0.09, ink, 0.13);
  label("> train.py", -1.55, 4.52, -0.296, 2.08, 0.37, mint);
  label("Saved to outputs/", -1.15, 3.98, -0.296, 2.91, 0.31, "white");
  for (let i = 0; i < 12; i++)
    box(-2.47 + i * 0.24, 3.49, -0.29, 0.18, 0.09, 0.02, mint, 0.01);
  box(0.35, 2.87, -0.34, 0.21, 0.12, 0.08, pink);
  box(-1.15, 2.33, 1.06, 3, 0.14, 1, green);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 12; i++)
      box(
        -2.46 + 0.238 * i,
        2.43,
        0.74 + j * 0.213,
        0.204,
        0.08,
        0.177,
        i === 11 ? pink : ivory,
        0.024,
      );
  box(1.02, 2.39, 1.09, 0.49, 0.25, 0.78, ivory, 0.2);
  // Archive tray with alternating tabs.
  box(2.64, 2.39, -0.3, 2.46, 0.26, 1.91, green);
  for (const x of [1.47, 3.81]) box(x, 2.84, -0.3, 0.14, 1.04, 1.91, green);
  for (let i = 0; i < 4; i++) {
    const z = -1.04 + i * 0.42,
      y = 3.36 - i * 0.13;
    box(2.64, y, z, 2.13, 1.5, 0.18, i === 2 ? blush : ivory, 0.09);
    box(
      2 + i * 0.41,
      y + 0.76,
      z,
      0.64,
      0.23,
      0.17,
      i === 2 ? pink : wood,
      0.08,
    );
  }
  box(2.64, 2.84, 0.66, 2.46, 1.06, 0.17, green, 0.085);
  label("outputs/", 2.64, 2.87, 0.754, 1.83, 0.43, "white");
  // Small desk plant.
  box(-3.44, 2.63, 0.26, 0.76, 0.75, 0.78, blush, 0.16);
  box(-3.44, 3, 0.26, 0.62, 0.07, 0.64, "#694e39");
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    const leaf = box(
      -3.44 + Math.sin(a) * 0.26,
      3.38,
      0.26 + Math.cos(a) * 0.23,
      0.28,
      0.72 + i * 0.06,
      0.24,
      i % 2 ? green : mint,
      0.13,
    );
    leaf.rotation.set(Math.cos(a) * 0.69, 0, -Math.sin(a) * 0.69);
  }
  function draw() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const size = Math.max(5.65, (4.65 * w) / h);
    Object.assign(camera, {
      left: -size,
      right: size,
      top: (size * h) / w,
      bottom: (-size * h) / w,
    });
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.render(scene, camera);
    const projected = [];
    for (const x of [1.36, 3.92])
      for (const y of [2.26, 4.2])
        for (const z of [-1.28, 0.84]) {
          const point = new T.Vector3(x, y, z).project(camera);
          projected.push({
            x: ((point.x + 1) / 2) * w,
            y: ((1 - point.y) / 2) * h,
          });
        }
    const xs = projected.map((point) => point.x);
    const ys = projected.map((point) => point.y);
    const left = Math.max(0, Math.min(...xs));
    const top = Math.max(0, Math.min(...ys));
    onTargetBounds({
      left,
      top,
      width: Math.max(0, Math.min(w, Math.max(...xs)) - left),
      height: Math.max(0, Math.min(h, Math.max(...ys)) - top),
      canvasWidth: w,
    });
  }
  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  draw();
  return () => {
    observer.disconnect();
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    key.shadow.dispose();
    renderer.dispose();
  };
}
