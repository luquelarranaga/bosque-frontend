import { api } from "@/utils/api";
import { groupBySpecies, SpeciesGroup } from "@/utils/groupBySpecies";
import { useFocusEffect } from "expo-router";
import React, { createContext, use, useCallback, useState } from "react";

interface Plant {
  plant_id: number;
  species: string;
}

interface DisplayImage {
  plant_id: number;
  img_url: string;
}

export interface PlantCard extends Plant {
  /** Null for plants without photos. */
  imageUrl: string | null;
}

interface SpeciesGroups {
  /** Null until they have loaded. */
  groups: SpeciesGroup<PlantCard>[] | null;
  /** Only when there is nothing to show. */
  hasError: boolean;
}

const SpeciesGroupsContext = createContext<SpeciesGroups>({
  groups: null,
  hasError: false,
});

export const useSpeciesGroups = () => use(SpeciesGroupsContext);

/** Loads the plants once for the species grid and the pages it opens. */
export function SpeciesGroupsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [groups, setGroups] = useState<SpeciesGroup<PlantCard>[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  // Also runs when coming back, so new and deleted plants are up to date.
  useFocusEffect(
    useCallback(() => {
      async function getPlants() {
        try {
          const [plantsRes, imagesRes] = await Promise.all([
            api.get<{ plants: Plant[] }>("/plants"),
            // Only has the plants with photos.
            api.get<{ displayImages: DisplayImage[] }>(
              "/images/display_images",
            ),
          ]);
          const imageUrls = new Map(
            imagesRes.data.displayImages.map((image) => [
              image.plant_id,
              image.img_url,
            ]),
          );
          const plants = plantsRes.data.plants
            .map(({ plant_id, species }) => ({
              plant_id,
              species,
              imageUrl: imageUrls.get(plant_id) ?? null,
            }))
            .sort((a, b) => a.plant_id - b.plant_id);
          setGroups(groupBySpecies(plants));
          setHasFailed(false);
        } catch (err) {
          console.log(err);
          setHasFailed(true);
        }
      }
      getPlants();
    }, []),
  );

  return (
    <SpeciesGroupsContext value={{ groups, hasError: hasFailed && !groups }}>
      {children}
    </SpeciesGroupsContext>
  );
}
