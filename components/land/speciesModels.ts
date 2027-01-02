import { findPlantSpecies } from "@/utils/plantMarker";
import { useCallback, useSyncExternalStore } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** The address of each species' model, in metres, by scientific name. */
// The models are made by scripts/markers/make_models.py.
const FILES: Record<string, string> = {
  "Quercus rotundifolia": require("@/assets/land/plants/quercus-rotundifolia.glb"),
  "Cistus ladanifer": require("@/assets/land/plants/cistus-ladanifer.glb"),
  "Pistacia lentiscus": require("@/assets/land/plants/pistacia-lentiscus.glb"),
  "Cistus albidus": require("@/assets/land/plants/cistus-albidus.glb"),
  "Salvia rosmarinus": require("@/assets/land/plants/salvia-rosmarinus.glb"),
  "Arbutus unedo": require("@/assets/land/plants/arbutus-unedo.glb"),
  "Quercus coccifera": require("@/assets/land/plants/quercus-coccifera.glb"),
  "Pinus pinea": require("@/assets/land/plants/pinus-pinea.glb"),
  "Nerium oleander": require("@/assets/land/plants/nerium-oleander.glb"),
  "Lavandula pedunculata": require("@/assets/land/plants/lavandula-pedunculata.glb"),
  "Genista hirsuta": require("@/assets/land/plants/genista-hirsuta.glb"),
  "Quercus faginea": require("@/assets/land/plants/quercus-faginea.glb"),
  "Cistus salviifolius": require("@/assets/land/plants/cistus-salviifolius.glb"),
  "Thymus mastichina": require("@/assets/land/plants/thymus-mastichina.glb"),
  "Phlomis purpurea": require("@/assets/land/plants/phlomis-purpurea.glb"),
  "Cistus monspeliensis": require("@/assets/land/plants/cistus-monspeliensis.glb"),
  "Lavandula stoechas": require("@/assets/land/plants/lavandula-stoechas.glb"),
  "Retama sphaerocarpa": require("@/assets/land/plants/retama-sphaerocarpa.glb"),
  "Trifolium campestre": require("@/assets/land/plants/trifolium-campestre.glb"),
  "Quercus suber": require("@/assets/land/plants/quercus-suber.glb"),
  "Pinus pinaster": require("@/assets/land/plants/pinus-pinaster.glb"),
  "Fraxinus angustifolia": require("@/assets/land/plants/fraxinus-angustifolia.glb"),
  "Populus nigra": require("@/assets/land/plants/populus-nigra.glb"),
  "Thapsia villosa": require("@/assets/land/plants/thapsia-villosa.glb"),
  "Tuberaria guttata": require("@/assets/land/plants/tuberaria-guttata.glb"),
  "Plantago lagopus": require("@/assets/land/plants/plantago-lagopus.glb"),
  "Echium plantagineum": require("@/assets/land/plants/echium-plantagineum.glb"),
  "Geranium purpureum": require("@/assets/land/plants/geranium-purpureum.glb"),
  "Erica arborea": require("@/assets/land/plants/erica-arborea.glb"),
  "Pistacia terebinthus": require("@/assets/land/plants/pistacia-terebinthus.glb"),
  "Myrtus communis": require("@/assets/land/plants/myrtus-communis.glb"),
  "Daphne gnidium": require("@/assets/land/plants/daphne-gnidium.glb"),
  "Cytisus scoparius": require("@/assets/land/plants/cytisus-scoparius.glb"),
  "Trifolium arvense": require("@/assets/land/plants/trifolium-arvense.glb"),
  "Geranium molle": require("@/assets/land/plants/geranium-molle.glb"),
  "Eucalyptus camaldulensis": require("@/assets/land/plants/eucalyptus-camaldulensis.glb"),
  "Ornithopus compressus": require("@/assets/land/plants/ornithopus-compressus.glb"),
  "Trifolium stellatum": require("@/assets/land/plants/trifolium-stellatum.glb"),
  "Trifolium glomeratum": require("@/assets/land/plants/trifolium-glomeratum.glb"),
  "Plantago coronopus": require("@/assets/land/plants/plantago-coronopus.glb"),
  "Olea europaea": require("@/assets/land/plants/olea-europaea.glb"),
  "Cistus crispus": require("@/assets/land/plants/cistus-crispus.glb"),
  "Cistus populifolius": require("@/assets/land/plants/cistus-populifolius.glb"),
  "Rhamnus alaternus": require("@/assets/land/plants/rhamnus-alaternus.glb"),
  "Erophaca baetica": require("@/assets/land/plants/erophaca-baetica.glb"),
  "Poterium sanguisorba": require("@/assets/land/plants/poterium-sanguisorba.glb"),
  "Rumex induratus": require("@/assets/land/plants/rumex-induratus.glb"),
  "Geranium lucidum": require("@/assets/land/plants/geranium-lucidum.glb"),
  "Medicago polymorpha": require("@/assets/land/plants/medicago-polymorpha.glb"),
  "Teucrium fruticans": require("@/assets/land/plants/teucrium-fruticans.glb"),
  "Citrus limon": require("@/assets/land/plants/citrus-limon.glb"),
  "Citrus sinensis": require("@/assets/land/plants/citrus-sinensis.glb"),
  "Phoenix dactylifera": require("@/assets/land/plants/phoenix-dactylifera.glb"),
  "Ceratonia siliqua": require("@/assets/land/plants/ceratonia-siliqua.glb"),
  "Vitis vinifera": require("@/assets/land/plants/vitis-vinifera.glb"),
  "Opuntia ficus-indica": require("@/assets/land/plants/opuntia-ficus-indica.glb"),
  "Helianthus annuus": require("@/assets/land/plants/helianthus-annuus.glb"),
};

export interface PlantModel {
  geometry: THREE.BufferGeometry;
  height: number;
}

const loader = new GLTFLoader();
/** Null for the ones that could not be loaded. */
const loaded = new Map<string, PlantModel | null>();
const loading = new Map<string, Promise<void>>();

async function load(file: string) {
  try {
    const { scene } = await loader.loadAsync(file);
    let geometry: THREE.BufferGeometry | undefined;
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) geometry = object.geometry;
    });
    if (!geometry) throw new Error(`No model in ${file}`);
    // The files leave these out. The shadows need them.
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    loaded.set(file, { geometry, height: geometry.boundingBox!.max.y });
  } catch (error) {
    console.error("Could not load a plant model:", error);
    loaded.set(file, null);
  }
}

const fileFor = (species: string) => {
  const found = findPlantSpecies(species);
  return found ? FILES[found.scientificName] : undefined;
};

/**
 * The model of a plant's species. Undefined while it loads, and null if there
 * is none for it.
 */
export function getSpeciesModel(species: string): PlantModel | null | undefined {
  const file = fileFor(species);
  return file ? loaded.get(file) : null;
}

/** Like `getSpeciesModel`, but loads the model and updates once it is ready. */
export function useSpeciesModel(species: string) {
  const file = fileFor(species);

  return useSyncExternalStore(
    useCallback(
      (onReady) => {
        if (!file || loaded.has(file)) return () => {};
        let isCurrent = true;
        if (!loading.has(file)) loading.set(file, load(file));
        loading.get(file)!.then(() => isCurrent && onReady());
        return () => {
          isCurrent = false;
        };
      },
      [file],
    ),
    () => getSpeciesModel(species),
  );
}
