import { groundHeight, isInsideBoundary, landCentre } from "@/utils/land";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { seeThrough } from "./shapes";
import { LOOK_KEYS, sumKeys, useHeldKeys } from "./useHeldKeys";
import { zoomDistance } from "./zoom";

const HAZE = "#dfe9e0";
const TURN_SPEED = 1.2;
const TILT_SPEED = 0.7;
const MAX_ANGLE = 1.7;
const SUN = new THREE.Vector3(-0.55, 0.75, 0.45).normalize();

const skyMaterial = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {
    top: { value: new THREE.Color("#7fb6d6") },
    horizon: { value: new THREE.Color(HAZE) },
    below: { value: new THREE.Color("#a5cbdc") },
  },
  vertexShader: `
    varying vec3 vDirection;
    void main() {
      vDirection = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    varying vec3 vDirection;
    uniform vec3 top;
    uniform vec3 horizon;
    uniform vec3 below;
    void main() {
      float height = normalize(vDirection).y;
      vec3 colour = mix(horizon, top, smoothstep(0.0, 0.6, height));
      // The land floats, so there is sky underneath it too.
      colour = mix(colour, below, smoothstep(0.05, 0.8, -height));
      gl_FragColor = vec4(colour, 1.0);
      #include <colorspace_fragment>
    }`,
});

/** Sky, haze and sunlight. The shadows follow whatever is being looked at. */
export function Atmosphere({ isWalking }: { isWalking: boolean }) {
  const sky = useRef<THREE.Mesh>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const [target] = useState(() => new THREE.Object3D());
  const reach = isWalking ? 45 : 145;

  useFrame(({ camera }) => {
    sky.current?.position.copy(camera.position);
    if (!sun.current) return;
    if (isWalking) {
      // Whole metres, so shadow edges don't shimmer while walking.
      target.position.copy(seeThrough.focus.value).round();
    } else {
      target.position.set(landCentre.x, 0, landCentre.z);
    }
    sun.current.position.copy(target.position).addScaledVector(SUN, 220);
  });

  return (
    <>
      {isWalking && <fog attach="fog" args={[HAZE, 45, 230]} />}
      <mesh ref={sky} material={skyMaterial} renderOrder={-1}>
        <sphereGeometry args={[900, 24, 16]} />
      </mesh>
      <hemisphereLight args={["#dcecff", "#b8a06c", 1.5]} />
      <primitive object={target} />
      <directionalLight
        key={reach}
        ref={sun}
        target={target}
        color="#fff0d2"
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={isWalking ? 0.06 : 0.3}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={1}
        shadow-camera-far={480}
      />
    </>
  );
}

/** Looks at the whole land: drag or use WASD to turn, scroll to zoom. */
export function AerialCamera({ isActive }: { isActive: boolean }) {
  const keys = useHeldKeys(isActive);
  const [offset] = useState(() => new THREE.Vector3());
  const [angles] = useState(() => new THREE.Spherical());
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const controls = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const orbit = new OrbitControls(camera, canvas);
    orbit.target.set(landCentre.x, 0, landCentre.z + 14);
    camera.position.set(landCentre.x, 215, landCentre.z + 225);
    orbit.enableDamping = true;
    orbit.minDistance = 12;
    orbit.maxDistance = 420;
    orbit.zoomSpeed = 1.1;
    orbit.maxPolarAngle = MAX_ANGLE;
    orbit.update();
    controls.current = orbit;
    return () => orbit.dispose();
  }, [camera, canvas]);

  useFrame((_, delta) => {
    const orbit = controls.current;
    if (!orbit) return;
    orbit.target.x = THREE.MathUtils.clamp(orbit.target.x, -160, 120);
    orbit.target.z = THREE.MathUtils.clamp(orbit.target.z, -150, 170);
    orbit.target.y = groundHeight(orbit.target.x, orbit.target.z);

    const [left, up] = sumKeys(keys.current, LOOK_KEYS);
    angles.setFromVector3(offset.subVectors(camera.position, orbit.target));
    const distance = zoomDistance(
      angles.radius,
      keys.current,
      delta,
      orbit.minDistance,
      orbit.maxDistance,
    );
    if (left || up || Math.abs(distance - angles.radius) > 0.001) {
      angles.radius = distance;
      angles.theta += left * TURN_SPEED * delta;
      angles.phi = THREE.MathUtils.clamp(
        angles.phi + up * TILT_SPEED * delta,
        0.05,
        MAX_ANGLE,
      );
      camera.position.setFromSpherical(angles).add(orbit.target);
    }
    orbit.update();

    const { position } = camera;
    if (isInsideBoundary(position)) {
      const ground = groundHeight(position.x, position.z);
      position.y = Math.max(position.y, ground + 2);
    }
  });

  return null;
}
