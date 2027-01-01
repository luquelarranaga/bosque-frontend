import data from "@/assets/land/land.json";

/**
 * The land in metres, measured from a fixed point (the building):
 * x grows to the east, z grows to the south and y is the height.
 */
export interface LandPoint {
  x: number;
  z: number;
}

const { origin, grid } = data;

// Length of one degree at this latitude, in metres.
const phi = (origin.latitude * Math.PI) / 180;
const METRES_PER_LATITUDE =
  111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
const METRES_PER_LONGITUDE =
  111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);

export function toLand(latitude: number, longitude: number): LandPoint {
  return {
    x: (longitude - origin.longitude) * METRES_PER_LONGITUDE,
    z: (origin.latitude - latitude) * METRES_PER_LATITUDE,
  };
}

export function toCoordinates({ x, z }: LandPoint) {
  return {
    latitude: origin.latitude - z / METRES_PER_LATITUDE,
    longitude: origin.longitude + x / METRES_PER_LONGITUDE,
  };
}

export const GRID_SIZE = grid.size;
export const GRID_STEP = grid.step;
export const LAND_WIDTH = (grid.size - 1) * grid.step;
export const LAND_X0 = grid.x0;
export const LAND_Z0 = grid.z0;

/** Height of a grid corner, in metres above the building. */
export const cornerHeight = (column: number, row: number) =>
  grid.heights[row * grid.size + column] / 100;

/** Height of the ground, matching the triangles drawn by Terrain exactly. */
export function groundHeight(x: number, z: number) {
  const last = grid.size - 1;
  const u = Math.min(Math.max((x - LAND_X0) / GRID_STEP, 0), last - 1e-6);
  const v = Math.min(Math.max((z - LAND_Z0) / GRID_STEP, 0), last - 1e-6);
  const column = Math.floor(u);
  const row = Math.floor(v);
  const fx = u - column;
  const fz = v - row;

  const northEast = cornerHeight(column + 1, row);
  const southWest = cornerHeight(column, row + 1);
  if (fx + fz <= 1) {
    const northWest = cornerHeight(column, row);
    return (
      northWest + (northEast - northWest) * fx + (southWest - northWest) * fz
    );
  }
  const southEast = cornerHeight(column + 1, row + 1);
  return (
    southEast +
    (southWest - southEast) * (1 - fx) +
    (northEast - southEast) * (1 - fz)
  );
}

export const boundary: LandPoint[] = data.boundary.map(([x, z]) => ({ x, z }));
export const tracks = data.tracks.map(({ width, points }) => ({
  width,
  points: points.map(([x, z]) => ({ x, z })),
}));
export const building = data.building;
export const water = data.water;
export const wildTrees = data.trees.map(([x, z, radius]) => ({ x, z, radius }));
export const groundTone = data.tone;

const xs = boundary.map((point) => point.x);
const zs = boundary.map((point) => point.z);
export const landCentre: LandPoint = {
  x: (Math.min(...xs) + Math.max(...xs)) / 2,
  z: (Math.min(...zs) + Math.max(...zs)) / 2,
};

export function isInsideBoundary({ x, z }: LandPoint) {
  let inside = false;
  for (let i = 0, j = boundary.length - 1; i < boundary.length; j = i++) {
    const a = boundary[i];
    const b = boundary[j];
    if (
      a.z > z !== b.z > z &&
      x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x
    ) {
      inside = !inside;
    }
  }
  return inside;
}

/** Closest point to `point` on the line between `a` and `b`. */
export function closestOnSegment(
  point: LandPoint,
  a: LandPoint,
  b: LandPoint,
): LandPoint {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const lengthSquared = dx * dx + dz * dz || 1;
  const t = Math.min(
    Math.max(((point.x - a.x) * dx + (point.z - a.z) * dz) / lengthSquared, 0),
    1,
  );
  return { x: a.x + dx * t, z: a.z + dz * t };
}

export const distanceBetween = (a: LandPoint, b: LandPoint) =>
  Math.hypot(a.x - b.x, a.z - b.z);

/** GPS and the drawn boundary can each be off by a few metres. */
const EDGE_TOLERANCE = 5;

/**
 * Where to draw something on the land. Points just outside the fence are
 * brought in beside it; anything further away gives null.
 */
export function placeOnLand(point: LandPoint): LandPoint | null {
  if (isInsideBoundary(point)) return point;
  let edge = boundary[0];
  boundary.forEach((a, i) => {
    const b = boundary[(i + 1) % boundary.length];
    const candidate = closestOnSegment(point, a, b);
    if (distanceBetween(point, candidate) < distanceBetween(point, edge)) {
      edge = candidate;
    }
  });
  const distance = distanceBetween(point, edge);
  if (distance > EDGE_TOLERANCE) return null;
  const inside = {
    x: edge.x + ((edge.x - point.x) / (distance || 1)) * 0.6,
    z: edge.z + ((edge.z - point.z) / (distance || 1)) * 0.6,
  };
  return isInsideBoundary(inside) ? inside : edge;
}

export function distanceToTracks(point: LandPoint) {
  let closest = Infinity;
  for (const { points, width } of tracks) {
    for (let i = 1; i < points.length; i++) {
      const onTrack = closestOnSegment(point, points[i - 1], points[i]);
      closest = Math.min(closest, distanceBetween(point, onTrack) - width / 2);
    }
  }
  return closest;
}

/** Converts a point to the building's own axes, which are slightly turned. */
export function toBuildingAxes(point: LandPoint, part: LandPoint): LandPoint {
  const cos = Math.cos(building.rotation);
  const sin = Math.sin(building.rotation);
  const dx = point.x - part.x;
  const dz = point.z - part.z;
  return { x: dx * cos - dz * sin, z: dx * sin + dz * cos };
}

export function fromBuildingAxes(local: LandPoint, part: LandPoint): LandPoint {
  const cos = Math.cos(building.rotation);
  const sin = Math.sin(building.rotation);
  return {
    x: part.x + local.x * cos + local.z * sin,
    z: part.z - local.x * sin + local.z * cos,
  };
}

/** Repeatable random numbers, so the scenery looks the same every time. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
