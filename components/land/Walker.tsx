import { distanceBetween, groundHeight, LandPoint } from "@/utils/land";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { isInWater, moveTo } from "./movement";
import type { LandPlant } from "./Plants";
import { seeThrough } from "./shapes";
import { LOOK_KEYS, sumKeys, useHeldKeys } from "./useHeldKeys";
import { zoomDistance } from "./zoom";

const WALK_SPEED = 3.2;
const RUN_SPEED = 7.5;
const GRAVITY = 22;
const DROP_HEIGHT = 16;
const REACH = 2.6;
const TURN_SPEED = 2;
const TILT_SPEED = 1.1;
const MIN_TILT = -0.15;
const MAX_TILT = 1.3;
const MIN_DISTANCE = 2.5;
const MAX_DISTANCE = 22;

/** How each key moves the walker: [sideways, forwards]. */
const MOVES: Record<string, [number, number]> = {
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

/** The plant within reach, preferring the one the walker is facing. */
function findNearby(
  plants: LandPlant[],
  position: LandPoint,
  heading: number,
): LandPlant | null {
  let best: LandPlant | null = null;
  let bestScore = Infinity;
  for (const plant of plants) {
    const distance = distanceBetween(plant.position, position);
    if (distance > REACH) continue;
    const facing =
      distance < 0.01
        ? 1
        : ((plant.position.x - position.x) * Math.sin(heading) +
            (plant.position.z - position.z) * Math.cos(heading)) /
          distance;
    const score = distance - facing;
    if (score < bestScore) {
      best = plant;
      bestScore = score;
    }
  }
  return best;
}

export type WalkerSpot = LandPoint & { heading: number };

interface WalkerProps {
  start: LandPoint;
  plants: LandPlant[];
  /** False while another screen is on top. */
  isActive: boolean;
  onNearby: (plant: LandPlant | null) => void;
  /** Kept up to date with where the walker is and which way they face. */
  spot: React.RefObject<WalkerSpot | null>;
}

export function Walker({
  start,
  plants,
  isActive,
  onNearby,
  spot,
}: WalkerProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const body = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);

  const keys = useHeldKeys(isActive);
  const view = useRef({ turn: 0, tilt: 0.32, distance: 6.5 });
  const nearbyId = useRef<number | null>(null);
  const walker = useRef({
    x: start.x,
    y: groundHeight(start.x, start.z) + DROP_HEIGHT,
    z: start.z,
    fall: 0,
    heading: Math.PI,
    stride: 0,
    pace: 0,
    squash: 0,
  });

  useEffect(() => {
    const landed = moveTo(start, start);
    walker.current.x = landed.x;
    walker.current.z = landed.z;
  }, [start]);

  useEffect(() => {
    let isDragging = false;
    const onPointerDown = () => (isDragging = true);
    const onPointerUp = () => (isDragging = false);
    const onPointerMove = (event: PointerEvent) => {
      if (!isDragging) return;
      view.current.turn -= event.movementX * 0.005;
      view.current.tilt = THREE.MathUtils.clamp(
        view.current.tilt + event.movementY * 0.004,
        MIN_TILT,
        MAX_TILT,
      );
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      view.current.distance = THREE.MathUtils.clamp(
        view.current.distance * Math.exp(event.deltaY * 0.0011),
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
    };

    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    seeThrough.enabled.value = 1;
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("wheel", onWheel);
      seeThrough.enabled.value = 0;
      onNearby(null);
    };
  }, [canvas, onNearby]);

  useFrame(({ camera }, frameTime) => {
    const delta = Math.min(frameTime, 0.05);
    const me = walker.current;

    const [lookLeft, lookUp] = sumKeys(keys.current, LOOK_KEYS);
    view.current.turn += lookLeft * TURN_SPEED * delta;
    view.current.tilt = THREE.MathUtils.clamp(
      view.current.tilt - lookUp * TILT_SPEED * delta,
      MIN_TILT,
      MAX_TILT,
    );
    view.current.distance = zoomDistance(
      view.current.distance,
      keys.current,
      delta,
      MIN_DISTANCE,
      MAX_DISTANCE,
    );
    const { turn, tilt, distance } = view.current;

    // Direction, relative to where the camera is looking.
    const [sideways, forwards] = sumKeys(keys.current, MOVES);
    const isMoving = sideways !== 0 || forwards !== 0;
    const isRunning =
      keys.current.has("ShiftLeft") || keys.current.has("ShiftRight");
    const speed = isMoving
      ? (isRunning ? RUN_SPEED : WALK_SPEED) * (isInWater(me) ? 0.5 : 1)
      : 0;
    me.pace = THREE.MathUtils.damp(me.pace, speed, 10, delta);

    if (isMoving) {
      const wanted = turn + Math.PI + Math.atan2(-sideways, forwards);
      const difference = THREE.MathUtils.euclideanModulo(
        wanted - me.heading + Math.PI,
        Math.PI * 2,
      );
      me.heading += (difference - Math.PI) * Math.min(1, delta * 12);
      const next = moveTo(me, {
        x: me.x + Math.sin(wanted) * me.pace * delta,
        z: me.z + Math.cos(wanted) * me.pace * delta,
      });
      me.x = next.x;
      me.z = next.z;
    }

    spot.current = { x: me.x, z: me.z, heading: me.heading };

    // Fall when dropped, then follow the ground.
    const ground = groundHeight(me.x, me.z);
    if (me.y > ground + 0.6 || me.fall > 0) {
      me.fall += GRAVITY * delta;
      me.y -= me.fall * delta;
      if (me.y <= ground) {
        me.squash = Math.min(me.fall / 40, 0.4);
        me.y = ground;
        me.fall = 0;
      }
    } else {
      me.y = THREE.MathUtils.damp(me.y, ground, 18, delta);
    }
    me.squash = THREE.MathUtils.damp(me.squash, 0, 8, delta);

    me.stride += me.pace * delta * 2.6;
    const swing = Math.sin(me.stride) * Math.min(me.pace / 5, 0.9);
    if (body.current) {
      body.current.position.set(
        me.x,
        me.y + Math.abs(Math.cos(me.stride)) * me.pace * 0.008,
        me.z,
      );
      body.current.rotation.y = me.heading;
      body.current.scale.set(1 + me.squash, 1 - me.squash, 1 + me.squash);
    }
    const fallingArms = me.fall > 0 ? 2.4 : 0;
    if (leftLeg.current) leftLeg.current.rotation.x = swing;
    if (rightLeg.current) rightLeg.current.rotation.x = -swing;
    if (leftArm.current) leftArm.current.rotation.x = -swing - fallingArms;
    if (rightArm.current) rightArm.current.rotation.x = swing - fallingArms;

    // Camera behind the walker, never below the ground.
    const focus = seeThrough.focus.value.set(me.x, me.y + 1.35, me.z);
    const flat = Math.cos(tilt) * distance;
    const x = me.x + Math.sin(turn) * flat;
    const z = me.z + Math.cos(turn) * flat;
    const y = Math.max(
      focus.y + Math.sin(tilt) * distance,
      groundHeight(x, z) + 0.5,
    );
    const follow = 1 - Math.exp(-delta * (me.fall > 0 ? 4 : 10));
    camera.position.x += (x - camera.position.x) * follow;
    camera.position.y += (y - camera.position.y) * follow;
    camera.position.z += (z - camera.position.z) * follow;
    camera.position.y = Math.max(
      camera.position.y,
      groundHeight(camera.position.x, camera.position.z) + 0.4,
    );
    camera.lookAt(focus);

    const nearby =
      me.fall > 0 ? null : findNearby(plants, me, me.heading);
    if ((nearby?.plant_id ?? null) !== nearbyId.current) {
      nearbyId.current = nearby?.plant_id ?? null;
      onNearby(nearby);
    }
  });

  return (
    <group ref={body}>
      <Limb limbRef={leftLeg} at={[0.11, 0.82, 0]} length={0.82} colour="#4d6480" foot />
      <Limb limbRef={rightLeg} at={[-0.11, 0.82, 0]} length={0.82} colour="#4d6480" foot />
      <Limb limbRef={leftArm} at={[0.28, 1.34, 0]} length={0.58} colour="#e2714f" />
      <Limb limbRef={rightArm} at={[-0.28, 1.34, 0]} length={0.58} colour="#e2714f" />
      <mesh position-y={1.1} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.62, 7]} />
        <meshStandardMaterial color="#e2714f" flatShading roughness={1} />
      </mesh>
      <mesh position-y={1.56} castShadow>
        <icosahedronGeometry args={[0.16, 1]} />
        <meshStandardMaterial color="#d9a27a" flatShading roughness={1} />
      </mesh>
      <mesh position-y={1.65} castShadow>
        <cylinderGeometry args={[0.3, 0.33, 0.035, 10]} />
        <meshStandardMaterial color="#ecd08a" flatShading roughness={1} />
      </mesh>
      <mesh position-y={1.73} castShadow>
        <cylinderGeometry args={[0.12, 0.17, 0.15, 8]} />
        <meshStandardMaterial color="#ecd08a" flatShading roughness={1} />
      </mesh>
    </group>
  );
}

interface LimbProps {
  limbRef: React.RefObject<THREE.Group | null>;
  at: [number, number, number];
  length: number;
  colour: string;
  foot?: boolean;
}

/** An arm or a leg that swings from its top end. */
function Limb({ limbRef, at, length, colour, foot = false }: LimbProps) {
  return (
    <group ref={limbRef} position={at}>
      <mesh position-y={-length / 2} castShadow>
        <boxGeometry args={[foot ? 0.17 : 0.12, length, foot ? 0.18 : 0.13]} />
        <meshStandardMaterial color={colour} flatShading roughness={1} />
      </mesh>
      {foot ? (
        <mesh position={[0, -length + 0.05, 0.05]} castShadow>
          <boxGeometry args={[0.18, 0.1, 0.3]} />
          <meshStandardMaterial color="#6b4a33" flatShading roughness={1} />
        </mesh>
      ) : (
        <mesh position-y={-length}>
          <icosahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color="#d9a27a" flatShading roughness={1} />
        </mesh>
      )}
    </group>
  );
}
