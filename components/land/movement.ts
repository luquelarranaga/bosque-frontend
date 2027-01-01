import {
  boundary,
  building,
  closestOnSegment,
  distanceBetween,
  fromBuildingAxes,
  isInsideBoundary,
  LandPoint,
  toBuildingAxes,
  water,
  wildTrees,
} from "@/utils/land";

const BODY_RADIUS = 0.35;

const obstacles = wildTrees.map((tree) => ({
  x: tree.x,
  z: tree.z,
  // Walk under big trees, but around their trunks and around bushes.
  radius: BODY_RADIUS + (tree.radius < 1.3 ? tree.radius * 0.5 : 0.35),
}));

function pushOutOfCircle(
  point: LandPoint,
  circle: LandPoint & { radius: number },
): LandPoint {
  const distance = distanceBetween(point, circle);
  if (distance >= circle.radius) return point;
  if (distance < 1e-4) return { x: circle.x + circle.radius, z: circle.z };
  const scale = circle.radius / distance;
  return {
    x: circle.x + (point.x - circle.x) * scale,
    z: circle.z + (point.z - circle.z) * scale,
  };
}

function pushOutOfBuilding(point: LandPoint): LandPoint {
  for (const part of building.parts) {
    const local = toBuildingAxes(point, part);
    const overlapX = part.width / 2 + BODY_RADIUS - Math.abs(local.x);
    const overlapZ = part.depth / 2 + BODY_RADIUS - Math.abs(local.z);
    if (overlapX <= 0 || overlapZ <= 0) continue;
    if (overlapX < overlapZ) local.x += overlapX * (local.x < 0 ? -1 : 1);
    else local.z += overlapZ * (local.z < 0 ? -1 : 1);
    point = fromBuildingAxes(local, part);
  }
  return point;
}

function pushOffFence(point: LandPoint): LandPoint {
  boundary.forEach((a, i) => {
    const b = boundary[(i + 1) % boundary.length];
    const closest = closestOnSegment(point, a, b);
    point = pushOutOfCircle(point, { ...closest, radius: BODY_RADIUS });
  });
  return point;
}

/** A plant can go anywhere on the land except under the building. */
export const canPlantAt = (point: LandPoint) =>
  isInsideBoundary(point) &&
  !building.parts.some((part) => {
    const local = toBuildingAxes(point, part);
    return (
      Math.abs(local.x) < part.width / 2 && Math.abs(local.z) < part.depth / 2
    );
  });

/**
 * In front of the walker and a little to their right, so they don't hide it.
 * Where they stand if that is blocked.
 */
export function spotInFront(walker: LandPoint & { heading: number }) {
  const sin = Math.sin(walker.heading);
  const cos = Math.cos(walker.heading);
  const ahead = {
    x: walker.x + sin * 1.3 - cos * 0.7,
    z: walker.z + cos * 1.3 + sin * 0.7,
  };
  return canPlantAt(ahead) ? ahead : { x: walker.x, z: walker.z };
}

/** Moves the walker, sliding along anything solid. Never leaves the land. */
export function moveTo(from: LandPoint, target: LandPoint): LandPoint {
  let point = target;
  // Twice, because leaving one obstacle can mean touching another.
  for (let i = 0; i < 2; i++) {
    for (const obstacle of obstacles) point = pushOutOfCircle(point, obstacle);
    point = pushOutOfBuilding(point);
    point = pushOffFence(point);
  }
  return isInsideBoundary(point) ? point : from;
}

export const isInWater = (point: LandPoint) =>
  distanceBetween(point, water) < water.radius;
