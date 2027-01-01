import {
  boundary,
  building,
  groundTone,
  LAND_WIDTH,
  LAND_X0,
  LAND_Z0,
  LandPoint,
  tracks,
  water,
  wildTrees,
} from "@/utils/land";
import type { ThreeEvent } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { buildIsland } from "./island";

const TEXTURE_SIZE = 2048;

// From bare reddish soil to pale dry grass.
const GROUND_COLOURS = ["#a98a4f", "#a3a04f", "#b5b45c", "#d6c878"].map(
  (colour) => new THREE.Color(colour).convertLinearToSRGB(),
);

function toneColour(tone: number) {
  const position = tone * (GROUND_COLOURS.length - 1);
  const index = Math.min(Math.floor(position), GROUND_COLOURS.length - 2);
  return GROUND_COLOURS[index]
    .clone()
    .lerp(GROUND_COLOURS[index + 1], position - index);
}

/** Paints the ground: grass, soil, shade under the trees and the tracks. */
function paintGround() {
  const small = document.createElement("canvas");
  small.width = small.height = groundTone.size;
  const smallContext = small.getContext("2d")!;
  const pixels = smallContext.createImageData(small.width, small.height);
  groundTone.rows.forEach((line, row) =>
    [...line].forEach((digit, column) => {
      const { r, g, b } = toneColour(Number(digit) / 9);
      pixels.data.set(
        [r * 255, g * 255, b * 255, 255],
        (row * small.width + column) * 4,
      );
    }),
  );
  smallContext.putImageData(pixels, 0, 0);

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TEXTURE_SIZE;
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.drawImage(small, 0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  // From here on, draw in metres.
  const scale = TEXTURE_SIZE / LAND_WIDTH;
  context.setTransform(scale, 0, 0, scale, -LAND_X0 * scale, -LAND_Z0 * scale);

  const spot = (x: number, z: number, radius: number, colour: string) => {
    const gradient = context.createRadialGradient(x, z, 0, x, z, radius);
    gradient.addColorStop(0, colour);
    gradient.addColorStop(0.6, colour);
    gradient.addColorStop(1, colour.slice(0, 7) + "00");
    context.fillStyle = gradient;
    context.fillRect(x - radius, z - radius, radius * 2, radius * 2);
  };
  wildTrees.forEach((tree) =>
    spot(tree.x, tree.z, tree.radius * 1.35, "#6d7a3a66"),
  );
  spot(water.x, water.z, water.radius * 1.7, "#6f9148cc");
  spot(building.parts[0].x - 1, building.parts[0].z + 1, 13, "#dccb98cc");

  context.lineCap = context.lineJoin = "round";
  const stroke = (points: LandPoint[], width: number, colour: string) => {
    context.beginPath();
    points.forEach(({ x, z }, i) =>
      i ? context.lineTo(x, z) : context.moveTo(x, z),
    );
    context.lineWidth = width;
    context.strokeStyle = colour;
    context.stroke();
  };
  // A worn line under the fence, so the shape is clear from above.
  stroke([...boundary, boundary[0]], 1.6, "#8f6a42aa");

  tracks.forEach(({ points, width }) => {
    stroke(points, width + 0.7, "#c9a56a88");
    stroke(points, width, "#d8b27c");
    // Vehicle tracks have a strip of grass between the wheels.
    if (width > 2) stroke(points, 0.55, "#b9a861");
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

interface TerrainProps {
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
}

export function Terrain({ onClick }: TerrainProps) {
  const { ground, rock } = useMemo(buildIsland, []);
  const texture = useMemo(paintGround, []);

  return (
    <>
      <mesh geometry={ground} receiveShadow onClick={onClick}>
        <meshStandardMaterial map={texture} flatShading roughness={1} />
      </mesh>
      <mesh geometry={rock}>
        <meshStandardMaterial vertexColors flatShading roughness={1} />
      </mesh>
    </>
  );
}
