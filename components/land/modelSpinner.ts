import { SPIN_TIME } from "@/components/FlatSpinningMarker";
import * as THREE from "three";

// Browsers only allow a few 3D canvases at a time, so all the models are drawn
// on a hidden one and copied to the canvas of each.

interface Spinner {
  context: CanvasRenderingContext2D;
  geometry: THREE.BufferGeometry;
  /** Half the width of the picture, in metres, so it fits from every side. */
  reach: number;
  middle: number;
  startTime: number | null;
}

/** How far down the markers are seen from, as in scripts/markers/shapes.py. */
const TILT = THREE.MathUtils.degToRad(10);

const visible = new Set<Spinner>();
let stage: ReturnType<typeof createStage> | null = null;
let frame = 0;

function createStage() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 20);
  camera.position.set(0, Math.sin(TILT) * 10, Math.cos(TILT) * 10);
  camera.lookAt(0, 0, 0);

  const mesh = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshLambertMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
    }),
  );
  // Lit from the top left, like the markers.
  const key = new THREE.DirectionalLight("#ffffff", 2);
  key.position.set(-3, 4, 4);
  const fill = new THREE.DirectionalLight("#ffffff", 0.4);
  fill.position.set(4, 0.5, 4);
  scene.add(mesh, key, fill, new THREE.AmbientLight("#ffffff", 1.6));
  return { renderer, scene, camera, mesh };
}

function measure(geometry: THREE.BufferGeometry) {
  const { array, count } = geometry.attributes.position;
  let radius = 0;
  let bottom = Infinity;
  let top = -Infinity;
  for (let i = 0; i < count * 3; i += 3) {
    radius = Math.max(radius, Math.hypot(array[i], array[i + 2]));
    bottom = Math.min(bottom, array[i + 1]);
    top = Math.max(top, array[i + 1]);
  }
  const halfHeight =
    ((top - bottom) / 2) * Math.cos(TILT) + radius * Math.sin(TILT);
  return {
    reach: Math.max(radius, halfHeight) * 1.04,
    middle: (top + bottom) / 2,
  };
}

function drawAll(time: number) {
  frame = requestAnimationFrame(drawAll);
  const { renderer, scene, camera, mesh } = stage!;

  for (const spinner of visible) {
    const { context, geometry, reach, middle } = spinner;
    const { width, height } = context.canvas;
    // Each starts from the front, as in the picture it takes the place of.
    spinner.startTime ??= time;
    mesh.geometry = geometry;
    mesh.rotation.y = ((time - spinner.startTime) / SPIN_TIME) * 2 * Math.PI;
    mesh.scale.setScalar(1 / reach);
    mesh.position.y = -middle / reach;
    if (renderer.domElement.width !== width) {
      renderer.setSize(width, height, false);
    }
    renderer.render(scene, camera);
    context.clearRect(0, 0, width, height);
    context.drawImage(renderer.domElement, 0, 0);
  }
}

/** Draws the model on the canvas, turning, until the returned function is called. */
export function spinModel(
  canvas: HTMLCanvasElement,
  geometry: THREE.BufferGeometry,
  /** Not measured, because the canvas may be on a page that is still hidden. */
  size: number,
) {
  stage ??= createStage();
  const pixels = Math.round(size * Math.min(window.devicePixelRatio, 2));
  canvas.width = canvas.height = pixels;
  const spinner: Spinner = {
    context: canvas.getContext("2d")!,
    geometry,
    ...measure(geometry),
    startTime: null,
  };

  const hide = () => {
    visible.delete(spinner);
    if (visible.size === 0) cancelAnimationFrame(frame);
  };
  // Nothing is drawn for those scrolled out of sight or on a hidden page.
  const observer = new IntersectionObserver((entries) => {
    if (!entries[entries.length - 1].isIntersecting) return hide();
    if (visible.size === 0) frame = requestAnimationFrame(drawAll);
    visible.add(spinner);
  });
  observer.observe(canvas);

  return () => {
    observer.disconnect();
    hide();
  };
}
