import ErrorView from "@/components/ErrorView";
import { GradientBackground } from "@/components/GradientBackground";
import { PlantImage } from "@/components/PlantImage";
import { SpeciesSearchBar } from "@/components/SpeciesSearchBar";
import { useTheme } from "@/hooks/use-theme";
import { api } from "@/utils/api";
import { matchesSearch } from "@/utils/searchSpecies";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

interface Plant {
  plant_id: number;
  species: string;
}

interface DisplayImage {
  plant_id: number;
  img_url: string;
}

interface PlantCard extends Plant {
  /** Null for plants without photos. */
  imageUrl: string | null;
}

export default function Plantas() {
  const { palette } = useTheme();
  const { width } = useWindowDimensions();
  // Each plant card takes up 190 including its margins.
  const numColumns = Math.max(2, Math.min(6, Math.floor(width / 190)));

  const [plants, setPlants] = useState<PlantCard[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      async function getPlants() {
        setIsLoading(true);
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
          setPlants(
            plantsRes.data.plants
              .map(({ plant_id, species }) => ({
                plant_id,
                species,
                imageUrl: imageUrls.get(plant_id) ?? null,
              }))
              .sort((a, b) => a.plant_id - b.plant_id),
          );
        } catch (err) {
          console.log(err);
          setIsLoading(false);
          setError(true);
        } finally {
          setIsLoading(false);
        }
      }
      getPlants();
    }, []),
  );

  if (error) return <ErrorView />;

  const matchingPlants = plants.filter(({ species }) =>
    matchesSearch(species, search),
  );

  return (
    <SafeAreaProvider>
      <GradientBackground>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={palette.tint} />
          </View>
        ) : (
          <SafeAreaView style={styles.safeArea}>
            <SpeciesSearchBar
              value={search}
              onChange={setSearch}
              species={plants.map(({ species }) => species)}
            />
            <FlatList<PlantCard>
              contentContainerStyle={styles.plantContainer}
              data={matchingPlants}
              // FlatList must be recreated when the number of columns changes.
              key={numColumns}
              numColumns={numColumns}
              keyExtractor={(item) => item.plant_id.toString()}
              renderItem={({ item }) => (
                <View>
                  <PlantImage
                    imageUrl={item.imageUrl}
                    species={item.species}
                    plantId={item.plant_id}
                  />
                </View>
              )}
            />
          </SafeAreaView>
        )}
      </GradientBackground>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  plantContainer: {
    alignItems: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
