import {
  boundary,
  closestOnSegment,
  distanceBetween,
  groundHeight,
  LandPoint,
  tracks,
} from "@/utils/land";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { placeInstances } from "./shapes";

const POST_GAP = 2.5;
const GATE_WIDTH = 4;
const RAIL_HEIGHTS = [0.5, 0.95];

const lengths = boundary.map((point, i) =>
  distanceBetween(point, boundary[(i + 1) % boundary.length]),
);
const perimeter = lengths.reduce((total, length) => total + length, 0);

function pointAlong(distance: number): LandPoint {
  let left = ((distance % perimeter) + perimeter) % perimeter;
  for (let i = 0; i < boundary.length; i++) {
    if (left <= lengths[i]) {
      const a = boundary[i];
      const b = boundary[(i + 1) % boundary.length];
      const t = left / (lengths[i] || 1);
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
    }
    left -= lengths[i];
  }
  return boundary[0];
}

/** How far along the fence the vehicle track comes in. */
function findGate() {
  const entrance = tracks[0].points[0];
  let best = { distance: Infinity, along: 0 };
  let along = 0;
  boundary.forEach((a, i) => {
    const point = closestOnSegment(
      entrance,
      a,
      boundary[(i + 1) % boundary.length],
    );
    const distance = distanceBetween(entrance, point);
    if (distance < best.distance) {
      best = { distance, along: along + distanceBetween(a, point) };
    }
    along += lengths[i];
  });
  return best.along;
}

const upright = (point: LandPoint, height: number) =>
  new THREE.Matrix4().makeTranslation(
    point.x,
    groundHeight(point.x, point.z) + height,
    point.z,
  );

function beam(a: LandPoint, b: LandPoint, height: number) {
  const start = new THREE.Vector3(a.x, groundHeight(a.x, a.z) + height, a.z);
  const end = new THREE.Vector3(b.x, groundHeight(b.x, b.z) + height, b.z);
  const object = new THREE.Object3D();
  object.position.copy(start).lerp(end, 0.5);
  object.lookAt(end);
  object.scale.set(1, 1, start.distanceTo(end));
  object.updateMatrix();
  return object.matrix;
}

function buildFence() {
  const start = findGate() + GATE_WIDTH / 2;
  const length = perimeter - GATE_WIDTH;
  const sections = Math.round(length / POST_GAP);
  const points = Array.from({ length: sections + 1 }, (_, i) =>
    pointAlong(start + (length * i) / sections),
  );
  const gate = [points[points.length - 1], points[0]];

  return {
    posts: points.map((point) => upright(point, 0.5)),
    rails: points
      .slice(1)
      .flatMap((point, i) =>
        RAIL_HEIGHTS.map((height) => beam(points[i], point, height)),
      ),
    gatePosts: gate.map((point) => upright(point, 0.8)),
    gateBars: [0.35, 0.7, 1.05, 1.35].map((height) =>
      beam(gate[0], gate[1], height),
    ),
  };
}

export function Fence() {
  const { posts, rails, gatePosts, gateBars } = useMemo(buildFence, []);
  const refs = useRef<Record<string, THREE.InstancedMesh | null>>({});

  useLayoutEffect(() => {
    placeInstances(refs.current.posts, posts);
    placeInstances(refs.current.rails, rails);
    placeInstances(refs.current.gatePosts, gatePosts);
    placeInstances(refs.current.gateBars, gateBars);
  }, [posts, rails, gatePosts, gateBars]);

  const parts: [string, number, [number, number, number], string][] = [
    ["posts", posts.length, [0.14, 1.4, 0.14], "#8a6440"],
    ["rails", rails.length, [0.05, 0.11, 1], "#a87e52"],
    ["gatePosts", gatePosts.length, [0.24, 2, 0.24], "#6f4e30"],
    ["gateBars", gateBars.length, [0.06, 0.12, 1], "#c89a63"],
  ];

  return parts.map(([name, count, size, colour]) => (
    <instancedMesh
      key={name}
      ref={(mesh) => {
        refs.current[name] = mesh;
      }}
      args={[undefined, undefined, count]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={size} />
      <meshStandardMaterial color={colour} flatShading roughness={1} />
    </instancedMesh>
  ));
}
