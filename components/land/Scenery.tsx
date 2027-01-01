import {
  boundary,
  building,
  createRandom,
  distanceBetween,
  distanceToTracks,
  groundHeight,
  isInsideBoundary,
  LandPoint,
  water,
  wildTrees,
} from "@/utils/land";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  blade,
  blob,
  createFadingMaterial,
  join,
  paint,
  placeInstances,
} from "./shapes";

/** Below this crown size, a wild plant is drawn as a bush without a trunk. */
export const BUSH_RADIUS = 1.3;
const GRASS_COUNT = 9000;

const leafMaterial = createFadingMaterial();
const trunkMaterial = createFadingMaterial("#6e5640");
const wallMaterial = createFadingMaterial("#f3e7cf");
const roofMaterials = {
  main: createFadingMaterial("#d9a566"),
  annex: createFadingMaterial("#dccfb4"),
};
const doorMaterial = createFadingMaterial("#4f7a6b");
const windowMaterial = createFadingMaterial("#5d8291");

// Shapes for a crown one metre wide, scaled to the size of each real tree.
const oakCrown = join([
  paint(blob(0.86, [0, 0.62, 0], 0.72, 1), "#ffffff"),
  paint(blob(0.52, [0.48, 0.42, 0.2], 0.75), "#e9ecdf"),
  paint(blob(0.5, [-0.42, 0.45, 0.34], 0.75), "#dfe5d2"),
  paint(blob(0.5, [-0.08, 0.4, -0.52], 0.75), "#e4e9d8"),
]);
const bushCrown = join([
  paint(blob(0.8, [0, 0.42, 0], 0.7), "#ffffff"),
  paint(blob(0.5, [0.45, 0.3, 0.15], 0.75), "#e6ead9"),
  paint(blob(0.45, [-0.4, 0.28, -0.2], 0.75), "#dde3cf"),
]);
const trunk = new THREE.CylinderGeometry(0.12, 0.2, 1, 6).translate(0, 0.5, 0);
const tuft = join(
  [0, 1.3, 2.5, 3.9, 5.2].map((angle, i) =>
    paint(blade(0.05, 0.2 + (i % 3) * 0.06, 0.08, angle), "#ffffff"),
  ),
);

const LEAF_COLOURS = ["#5f7d3e", "#6d8a45", "#557245", "#7c9150", "#4f6d3f"];
const GRASS_COLOURS = ["#c9bd62", "#b3b355", "#d8c97c", "#9aa84c"];

function placeTrees(plants: LandPoint[]) {
  const random = createRandom(7);
  const crowns: THREE.Matrix4[] = [];
  const crownColours: THREE.Color[] = [];
  const trunks: THREE.Matrix4[] = [];
  const bushes: THREE.Matrix4[] = [];
  const bushColours: THREE.Color[] = [];
  const object = new THREE.Object3D();

  wildTrees.forEach((tree) => {
    const turn = random() * Math.PI * 2;
    const stretch = 0.9 + random() * 0.25;
    const colour = new THREE.Color(
      LEAF_COLOURS[Math.floor(random() * LEAF_COLOURS.length)],
    );
    // The photo may already show one of the saved plants: don't draw it twice.
    if (plants.some((plant) => distanceBetween(plant, tree) < 1.2)) return;

    const ground = groundHeight(tree.x, tree.z);
    object.rotation.set(0, turn, 0);
    if (tree.radius < BUSH_RADIUS) {
      object.position.set(tree.x, ground - 0.1, tree.z);
      object.scale.set(tree.radius, tree.radius * stretch, tree.radius);
      object.updateMatrix();
      bushes.push(object.matrix.clone());
      bushColours.push(colour);
      return;
    }
    const trunkHeight = 1.1 + tree.radius * 0.4;
    object.position.set(tree.x, ground + trunkHeight, tree.z);
    object.scale.set(tree.radius, tree.radius * stretch, tree.radius);
    object.updateMatrix();
    crowns.push(object.matrix.clone());
    crownColours.push(colour);

    const thickness = 0.7 + tree.radius * 0.35;
    object.position.y = ground - 0.2;
    object.scale.set(thickness, trunkHeight + tree.radius * 0.5, thickness);
    object.updateMatrix();
    trunks.push(object.matrix.clone());
  });

  return { crowns, crownColours, trunks, bushes, bushColours };
}

export function WildTrees({ plants }: { plants: LandPoint[] }) {
  const placed = useMemo(() => placeTrees(plants), [plants]);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const bushRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    placeInstances(crownRef.current, placed.crowns, placed.crownColours);
    placeInstances(trunkRef.current, placed.trunks);
    placeInstances(bushRef.current, placed.bushes, placed.bushColours);
  }, [placed]);

  return (
    <>
      <instancedMesh
        key={`crowns-${placed.crowns.length}`}
        ref={crownRef}
        args={[oakCrown, leafMaterial, placed.crowns.length]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        key={`trunks-${placed.trunks.length}`}
        ref={trunkRef}
        args={[trunk, trunkMaterial, placed.trunks.length]}
        castShadow
      />
      <instancedMesh
        key={`bushes-${placed.bushes.length}`}
        ref={bushRef}
        args={[bushCrown, leafMaterial, placed.bushes.length]}
        castShadow
        receiveShadow
      />
    </>
  );
}

function placeGrass() {
  const random = createRandom(21);
  const xs = boundary.map((point) => point.x);
  const zs = boundary.map((point) => point.z);
  const minX = Math.min(...xs);
  const minZ = Math.min(...zs);
  const width = Math.max(...xs) - minX;
  const depth = Math.max(...zs) - minZ;

  const matrices: THREE.Matrix4[] = [];
  const colours: THREE.Color[] = [];
  const object = new THREE.Object3D();
  while (matrices.length < GRASS_COUNT) {
    const point = { x: minX + random() * width, z: minZ + random() * depth };
    if (
      !isInsideBoundary(point) ||
      distanceBetween(point, building.parts[0]) < 8 ||
      distanceBetween(point, water) < water.radius + 0.3 ||
      distanceToTracks(point) < 0.2
    ) {
      continue;
    }
    object.position.set(point.x, groundHeight(point.x, point.z), point.z);
    object.rotation.y = random() * Math.PI * 2;
    object.scale.setScalar(0.7 + random() * 0.9);
    object.updateMatrix();
    matrices.push(object.matrix.clone());
    colours.push(
      new THREE.Color(
        GRASS_COLOURS[Math.floor(random() * GRASS_COLOURS.length)],
      ),
    );
  }
  return { matrices, colours };
}

export function Grass() {
  const { matrices, colours } = useMemo(placeGrass, []);
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(
    () => placeInstances(ref.current, matrices, colours),
    [matrices, colours],
  );

  return (
    <instancedMesh ref={ref} args={[tuft, undefined, GRASS_COUNT]}>
      <meshStandardMaterial
        vertexColors
        roughness={1}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

export function Building() {
  return building.parts.map((part) => {
    const isMain = part.name === "main";
    const { width, depth, height } = part;
    const south = depth / 2 + 0.02;
    return (
      <group
        key={part.name}
        position={[part.x, groundHeight(part.x, part.z), part.z]}
        rotation-y={building.rotation}
      >
        <mesh
          material={wallMaterial}
          position-y={height / 2 - 0.3}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, height + 0.6, depth]} />
        </mesh>
        <mesh
          material={isMain ? roofMaterials.main : roofMaterials.annex}
          position-y={height + 0.1}
          rotation-z={isMain ? 0.05 : 0.07}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width + 0.6, 0.2, depth + 0.6]} />
        </mesh>
        <mesh
          material={doorMaterial}
          position={[isMain ? 0.9 : 0, 1, south]}
        >
          <boxGeometry args={[1, 2, 0.08]} />
        </mesh>
        {isMain &&
          [
            [-2, 1.6, south, 0],
            [-width / 2 - 0.02, 1.7, -2, Math.PI / 2],
            [width / 2 + 0.02, 1.7, 1.5, Math.PI / 2],
          ].map(([x, y, z, turn], i) => (
            <mesh
              key={i}
              material={windowMaterial}
              position={[x, y, z]}
              rotation-y={turn}
            >
              <boxGeometry args={[1.1, 0.95, 0.08]} />
            </mesh>
          ))}
      </group>
    );
  });
}

/** The water sits a little below its bank. */
const WATER_LEVEL = -0.14;

function buildPond() {
  const random = createRandom(3);
  const shore = new THREE.Shape();
  const deep = new THREE.Shape();
  const edge: THREE.BufferGeometry[] = [];
  const steps = 36;
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const radius = water.radius * (0.95 + random() * 0.1);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const inner = 0.62 + random() * 0.1;
    if (i === 0) {
      shore.moveTo(x, z);
      deep.moveTo(x * inner, z * inner);
    } else {
      shore.lineTo(x, z);
      deep.lineTo(x * inner, z * inner);
    }
    edge.push(
      paint(
        blob(0.25 + random() * 0.32, [x * 1.03, WATER_LEVEL, z * 1.03], 0.65),
        ["#b9b0a0", "#a39a8a", "#cbc2b0"][i % 3],
      ),
    );
    if (i % 4 === 0) {
      for (let j = 0; j < 9; j++) {
        edge.push(
          paint(
            blade(0.07, 0.9 + random() * 0.6, 0.15, random() * 6),
            "#7f9a45",
          ).translate(
            x * 1.1 + (random() - 0.5) * 0.9,
            -0.1,
            z * 1.1 + (random() - 0.5) * 0.9,
          ),
        );
      }
    }
  }
  return {
    shore: new THREE.ShapeGeometry(shore).rotateX(Math.PI / 2),
    deep: new THREE.ShapeGeometry(deep).rotateX(Math.PI / 2),
    edge: join(edge),
  };
}

export function Pond() {
  const { shore, deep, edge } = useMemo(buildPond, []);
  return (
    <group position={[water.x, water.level, water.z]}>
      <mesh geometry={shore} position-y={WATER_LEVEL} receiveShadow>
        <meshStandardMaterial
          color="#66b7b8"
          roughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={deep} position-y={WATER_LEVEL + 0.015} receiveShadow>
        <meshStandardMaterial
          color="#4a9fa9"
          roughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={edge} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          flatShading
          roughness={1}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
