import type { MapPlant } from "@/components/PlantMapModal";
import { groundHeight, LandPoint } from "@/utils/land";
import { getPlantType, PlantType } from "@/utils/plantType";
import { useFrame } from "@react-three/fiber";
import React, { useRef } from "react";
import * as THREE from "three";
import { blade, blob, createFadingMaterial, join, paint } from "./shapes";
import { getSpeciesModel, PlantModel, useSpeciesModel } from "./speciesModels";

export interface LandPlant extends MapPlant {
  position: LandPoint;
}

// For plants of other species: one model per type, in metres. Brighter than the
// wild plants around them.
const TYPE_MODELS: Record<PlantType, PlantModel> = {
  tree: {
    height: 2.7,
    geometry: join([
      paint(
        new THREE.CylinderGeometry(0.05, 0.1, 1.5, 6).translate(0, 0.7, 0),
        "#8a6242",
      ),
      paint(blob(0.72, [0, 1.75, 0], 0.95, 1), "#86b94f"),
      paint(blob(0.45, [0.36, 1.5, 0.2], 0.9), "#78ab47"),
      paint(blob(0.42, [-0.34, 1.6, -0.18], 0.9), "#95c65b"),
      paint(blob(0.4, [0.02, 2.25, 0.05], 0.9), "#9fd066"),
    ]),
  },
  shrub: {
    height: 1,
    geometry: join([
      paint(blob(0.42, [0, 0.36, 0], 0.9, 1), "#6fa65a"),
      paint(blob(0.3, [0.28, 0.27, 0.12], 0.9), "#7fb765"),
      paint(blob(0.28, [-0.25, 0.28, 0.16], 0.9), "#639850"),
      ...[0, 1, 2, 3, 4, 5, 6].map((i) =>
        paint(
          blob(0.055, [
            Math.cos(i * 0.9) * 0.3,
            0.55 + (i % 3) * 0.08,
            Math.sin(i * 0.9) * 0.3,
          ]),
          "#c28ad6",
        ),
      ),
    ]),
  },
  herb: {
    height: 0.6,
    geometry: join([
      ...Array.from({ length: 11 }, (_, i) =>
        paint(
          blade(0.13, 0.26 + (i % 3) * 0.07, 0.17, i * 2.4),
          i % 2 ? "#8cc152" : "#a5d467",
        ),
      ),
      ...[0, 1, 2, 3].map((i) =>
        paint(
          blob(0.05, [
            Math.cos(i * 1.7) * 0.12,
            0.36 + i * 0.04,
            Math.sin(i * 1.7) * 0.12,
          ]),
          "#f6d64a",
        ),
      ),
    ]),
  },
};

const plantMaterial = createFadingMaterial();
plantMaterial.side = THREE.DoubleSide;

const pinGeometry = new THREE.OctahedronGeometry(1).scale(0.7, 1, 0.7);

export const plantHeight = (plant: MapPlant) =>
  (getSpeciesModel(plant.species) ?? TYPE_MODELS[getPlantType(plant)]).height;

/** The plant itself, looking like the marker of its species on the map. */
function PlantMesh({ plant }: { plant: LandPlant }) {
  const speciesModel = useSpeciesModel(plant.species);
  // Still loading: better nothing for a moment than the wrong plant.
  if (speciesModel === undefined) return null;

  const { geometry } = speciesModel ?? TYPE_MODELS[getPlantType(plant)];
  const { x, z } = plant.position;
  return (
    <mesh
      geometry={geometry}
      material={plantMaterial}
      position={[x, groundHeight(x, z) - 0.03, z]}
      // Turned a little, but still facing south like the marker does.
      rotation-y={Math.sin(plant.plant_id * 1.7) * 0.5}
      castShadow
      receiveShadow
    />
  );
}

interface PlantsProps {
  plants: LandPlant[];
  highlightedId: number | null;
  /** Off while choosing where to drop the walker, so clicks reach the ground. */
  isClickable: boolean;
  /** Shows the pins through trees, for the view from above. */
  pinsOnTop: boolean;
  onSelect: (plant: LandPlant) => void;
  onHover: (plant: LandPlant | null) => void;
}

export function Plants({
  plants,
  highlightedId,
  isClickable,
  pinsOnTop,
  onSelect,
  onHover,
}: PlantsProps) {
  const pins = useRef(new Map<number, THREE.Mesh>());

  // Keep the pins about the same size on screen from any distance.
  useFrame(({ camera, clock }) => {
    plants.forEach((plant) => {
      const pin = pins.current.get(plant.plant_id);
      if (!pin) return;
      const { x, z } = plant.position;
      const isHighlighted = plant.plant_id === highlightedId;
      const base = groundHeight(x, z) + plantHeight(plant);
      const distance = camera.position.distanceTo(pin.position);
      const size =
        THREE.MathUtils.clamp(distance * 0.0085, 0.09, 3) *
        (isHighlighted ? 1.5 : 1);
      const bounce = isHighlighted ? Math.sin(clock.elapsedTime * 4) * 0.25 : 0;
      pin.scale.setScalar(size);
      pin.position.set(x, base + size * (1.5 + bounce), z);
      pin.rotation.y = clock.elapsedTime * 0.8 + plant.plant_id;
    });
  });

  return plants.map((plant) => {
    const { x, z } = plant.position;
    const handlers = isClickable
      ? {
          onClick: (event: { delta: number; stopPropagation: () => void }) => {
            // Ignore the end of a drag that was turning the camera.
            if (event.delta > 5) return;
            event.stopPropagation();
            onSelect(plant);
          },
          onPointerOver: () => onHover(plant),
          onPointerOut: () => onHover(null),
        }
      : {};
    return (
      <group key={plant.plant_id} {...handlers}>
        <PlantMesh plant={plant} />
        <mesh
          ref={(pin) => {
            if (pin) pins.current.set(plant.plant_id, pin);
            else pins.current.delete(plant.plant_id);
          }}
          geometry={pinGeometry}
          position={[x, groundHeight(x, z) + 3, z]}
          renderOrder={pinsOnTop ? 1 : 0}
        >
          <meshStandardMaterial
            color={plant.plant_id === highlightedId ? "#ffd34d" : "#f26b4e"}
            emissive={plant.plant_id === highlightedId ? "#a87400" : "#8a2410"}
            flatShading
            depthTest={!pinsOnTop}
            transparent={pinsOnTop}
          />
        </mesh>
      </group>
    );
  });
}
