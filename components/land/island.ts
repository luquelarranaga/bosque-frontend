import {
  boundary,
  closestOnSegment,
  distanceBetween,
  GRID_SIZE,
  GRID_STEP,
  groundHeight,
  LAND_WIDTH,
  LAND_X0,
  LAND_Z0,
  LandPoint,
} from "@/utils/land";
import * as THREE from "three";

/** Ground left outside the fence, so the posts don't stand on thin air. */
const RIM = 1.2;
const EDGE_DEPTH = 2.6;
const GRASS_DEPTH = 0.45;

const GRASS = new THREE.Color("#8f9a48");
const SOIL = new THREE.Color("#b98a58");
const ROCK = new THREE.Color("#b0a08c");

/** Positive when the points go round one way, negative for the other. */
const signedArea = (points: LandPoint[]) =>
  points.reduce((total, a, i) => {
    const b = points[(i + 1) % points.length];
    return total + (a.x * b.z - b.x * a.z) / 2;
  }, 0);

/** The boundary, moved outwards by the rim. */
function buildOutline(): LandPoint[] {
  const side = Math.sign(signedArea(boundary));
  const outward = (a: LandPoint, b: LandPoint) => {
    const length = distanceBetween(a, b) || 1;
    return {
      x: (side * (b.z - a.z)) / length,
      z: (-side * (b.x - a.x)) / length,
    };
  };
  return boundary.map((point, i) => {
    const before = boundary[(i + boundary.length - 1) % boundary.length];
    const after = boundary[(i + 1) % boundary.length];
    const a = outward(before, point);
    const b = outward(point, after);
    const x = a.x + b.x;
    const z = a.z + b.z;
    const length = Math.hypot(x, z) || 1;
    return {
      x: point.x + (x / length) * RIM,
      z: point.z + (z / length) * RIM,
    };
  });
}

const outline = buildOutline();

function distanceToEdge(point: LandPoint) {
  let closest = Infinity;
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    closest = Math.min(
      closest,
      distanceBetween(point, closestOnSegment(point, a, b)),
    );
  });
  return closest;
}

function isInsideOutline({ x, z }: LandPoint) {
  let inside = false;
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    if (
      a.z > z !== b.z > z &&
      x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x
    ) {
      inside = !inside;
    }
  });
  return inside;
}

/** The part of `shape` that falls inside a triangle. */
function clipToTriangle(shape: LandPoint[], triangle: LandPoint[]) {
  const side = Math.sign(signedArea(triangle));
  return triangle.reduce((points, a, i) => {
    const b = triangle[(i + 1) % 3];
    const depth = (p: LandPoint) =>
      side * ((b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x));
    const kept: LandPoint[] = [];
    points.forEach((p, j) => {
      const q = points[(j + 1) % points.length];
      const dp = depth(p);
      const dq = depth(q);
      if (dp >= 0) kept.push(p);
      if (dp >= 0 !== dq >= 0) {
        const t = dp / (dp - dq);
        kept.push({ x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t });
      }
    });
    return kept;
  }, shape);
}

/** Every triangle of ground, cut to the shape of the land. */
function buildTriangles(): LandPoint[][] {
  const corners = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
    const point = {
      x: LAND_X0 + (i % GRID_SIZE) * GRID_STEP,
      z: LAND_Z0 + Math.floor(i / GRID_SIZE) * GRID_STEP,
    };
    return { point, inside: isInsideOutline(point), edge: distanceToEdge(point) };
  });

  const triangles: LandPoint[][] = [];
  const add = (indices: number[]) => {
    const found = indices.map((index) => corners[index]);
    const points = found.map((corner) => corner.point);
    // Far enough from the edge that nothing can cross this triangle.
    if (found[0].edge > GRID_STEP * Math.SQRT2) {
      if (found[0].inside) triangles.push(points);
      return;
    }
    const piece = clipToTriangle(outline, points);
    if (piece.length < 3) return;
    THREE.ShapeUtils.triangulateShape(
      piece.map(({ x, z }) => new THREE.Vector2(x, z)),
      [],
    ).forEach((face) => {
      const cut = face.map((index) => piece[index]);
      if (Math.abs(signedArea(cut)) < 1e-6) return;
      // Same direction as the whole triangles, so they all face up.
      if (signedArea(cut) * signedArea(points) < 0) cut.reverse();
      triangles.push(cut);
    });
  };

  for (let row = 0; row < GRID_SIZE - 1; row++) {
    for (let column = 0; column < GRID_SIZE - 1; column++) {
      const northWest = row * GRID_SIZE + column;
      const southWest = northWest + GRID_SIZE;
      add([northWest, southWest, northWest + 1]);
      add([southWest, southWest + 1, northWest + 1]);
    }
  }
  return triangles;
}

/** Uneven rock: always the same value for the same place. */
function roughness({ x, z }: LandPoint) {
  const value = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/** How far below the ground the underside is: deeper towards the middle. */
function thickness(point: LandPoint) {
  const edge = distanceToEdge(point);
  return EDGE_DEPTH + edge * 0.8 + roughness(point) * Math.min(edge, 5) * 0.7;
}

function toGeometry(positions: number[], extra: Record<string, number[]>) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  if (extra.uv) {
    geometry.setAttribute(
      "uv",
      new THREE.Float32BufferAttribute(extra.uv, 2),
    );
  }
  if (extra.color) {
    geometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(extra.color, 3),
    );
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** The land as a floating island: the ground on top and the rock below. */
export function buildIsland() {
  const triangles = buildTriangles();

  const top: number[] = [];
  const uv: number[] = [];
  const rock: number[] = [];
  const rockColours: number[] = [];
  const colour = new THREE.Color();

  const addRock = (points: [LandPoint, number][], shade: THREE.Color) =>
    points.forEach(([{ x, z }, y]) => {
      rock.push(x, y, z);
      rockColours.push(shade.r, shade.g, shade.b);
    });

  triangles.forEach((triangle) => {
    triangle.forEach(({ x, z }) => {
      top.push(x, groundHeight(x, z), z);
      uv.push((x - LAND_X0) / LAND_WIDTH, 1 - (z - LAND_Z0) / LAND_WIDTH);
    });
    const depths = triangle.map(thickness);
    const under = triangle.map((point, i): [LandPoint, number] => [
      point,
      groundHeight(point.x, point.z) - depths[i],
    ]);
    colour.copy(SOIL).lerp(ROCK, Math.min((depths[0] - EDGE_DEPTH) / 7, 1));
    addRock(under.reverse(), colour);
  });

  // The cut around the edge: a strip of grass, then soil.
  const isForwards = signedArea(outline) > 0;
  outline.forEach((from, i) => {
    const to = outline[(i + 1) % outline.length];
    const steps = Math.ceil(distanceBetween(from, to) / 0.5);
    for (let step = 0; step < steps; step++) {
      const ends = [step, step + 1].map((n) => ({
        x: from.x + ((to.x - from.x) * n) / steps,
        z: from.z + ((to.z - from.z) * n) / steps,
      }));
      const [a, b] = isForwards ? ends : ends.reverse();
      const heights = [a, b].map(({ x, z }) => groundHeight(x, z));
      const band = (start: number, end: number, shade: THREE.Color) =>
        addRock(
          [
            [a, heights[0] - start],
            [b, heights[1] - start],
            [a, heights[0] - end],
            [b, heights[1] - start],
            [b, heights[1] - end],
            [a, heights[0] - end],
          ],
          shade,
        );
      band(0, GRASS_DEPTH, GRASS);
      band(GRASS_DEPTH, EDGE_DEPTH, SOIL);
    }
  });

  return {
    ground: toGeometry(top, { uv }),
    rock: toGeometry(rock, { color: rockColours }),
  };
}
