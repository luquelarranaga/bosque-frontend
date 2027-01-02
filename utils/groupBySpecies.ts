import { findPlantSpecies, getSpeciesKey } from "@/utils/plantMarker";

export interface SpeciesGroup<Plant> {
  key: string;
  name: string;
  /** Null for species without a marker of their own. */
  scientificName: string | null;
  plants: Plant[];
}

/** The different species among the plants, in alphabetical order. */
export function groupBySpecies<Plant extends { species: string }>(
  plants: Plant[],
): SpeciesGroup<Plant>[] {
  const groups = new Map<string, SpeciesGroup<Plant>>();
  for (const plant of plants) {
    const key = getSpeciesKey(plant.species);
    const group = groups.get(key);
    if (group) {
      group.plants.push(plant);
      continue;
    }
    const known = findPlantSpecies(plant.species);
    groups.set(key, {
      key,
      name: known?.name ?? (plant.species.trim() || "sin nombre"),
      scientificName: known?.scientificName ?? null,
      plants: [plant],
    });
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export const countPlants = (count: number) =>
  count === 1 ? "1 planta" : `${count} plantas`;
