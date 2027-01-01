import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Gives a shape one flat colour so several can be joined into one model. */
export function paint(geometry: THREE.BufferGeometry, colour: string) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.deleteAttribute("uv");
  const { r, g, b } = new THREE.Color(colour);
  const count = flat.attributes.position.count;
  const colours = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colours.set([r, g, b], i * 3);
  flat.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  return flat;
}

export const join = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts);

/** A faceted ball, used for leaves and stones. */
export const blob = (
  radius: number,
  [x, y, z]: [number, number, number],
  squash = 1,
  detail = 0,
) =>
  new THREE.IcosahedronGeometry(radius, detail)
    .scale(1, squash, 1)
    .rotateY(x * 7 + z * 5)
    .translate(x, y, z);

/** A thin upright triangle, used for grass and herbs. */
export function blade(
  width: number,
  height: number,
  lean: number,
  angle: number,
) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [-width / 2, 0, 0, width / 2, 0, 0, 0, height, lean],
      3,
    ),
  );
  geometry.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3),
  );
  return geometry.rotateY(angle);
}

/** Where the walker is. Anything between them and the camera is faded out. */
export const seeThrough = {
  focus: { value: new THREE.Vector3() },
  enabled: { value: 0 },
};

/** A material that fades out in front of the walker. */
export function createFadingMaterial(colour?: string) {
  const material = new THREE.MeshStandardMaterial({
    color: colour ?? "#ffffff",
    // Without a colour of its own, it uses the ones given by `paint`.
    vertexColors: colour === undefined,
    flatShading: true,
    roughness: 1,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFocus = seeThrough.focus;
    shader.uniforms.uSeeThrough = seeThrough.enabled;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFadePoint;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 fadePoint = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          fadePoint = instanceMatrix * fadePoint;
        #endif
        vFadePoint = (modelMatrix * fadePoint).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vFadePoint;
        uniform vec3 uFocus;
        uniform float uSeeThrough;`,
      )
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
        if (uSeeThrough > 0.5) {
          vec3 line = uFocus - cameraPosition;
          float along = clamp(dot(vFadePoint - cameraPosition, line) / dot(line, line), 0.0, 1.0);
          float gap = distance(vFadePoint, cameraPosition + line * along);
          // An even pattern of dots, thinner the closer it is to the walker.
          vec2 cell = floor(gl_FragCoord.xy);
          float pattern = fract(52.9829189 * fract(dot(cell, vec2(0.06711056, 0.00583715))));
          if (along < 0.97 && pattern > smoothstep(0.7, 1.7, gap)) discard;
        }`,
      );
  };
  return material;
}

/** Fills an instanced mesh, one placement per instance. */
export function placeInstances(
  mesh: THREE.InstancedMesh | null,
  matrices: THREE.Matrix4[],
  colours?: THREE.Color[],
) {
  if (!mesh) return;
  matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
  colours?.forEach((colour, i) => mesh.setColorAt(i, colour));
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}
