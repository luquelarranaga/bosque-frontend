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

interface DisplayImage {
  plant_id: number;
  species: string;
  date_taken: string;
  img_url: string;
}

export default function Plantas() {
  const { palette } = useTheme();
  const { width } = useWindowDimensions();
  // Each plant card takes up 190 including its margins.
  const numColumns = Math.max(2, Math.min(6, Math.floor(width / 190)));

  const [plantImages, setPlantImages] = useState<DisplayImage[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      async function getPlantImages() {
        setIsLoading(true);
        try {
          const { data } = await api.get<{ displayImages: DisplayImage[] }>(
            "/images/display_images",
          );
          setPlantImages(data.displayImages);
        } catch (err) {
          console.log(err);
          setIsLoading(false);
          setError(true);
        } finally {
          setIsLoading(false);
        }
      }
      getPlantImages();
    }, []),
  );

  if (error) return <ErrorView />;

  const matchingImages = plantImages.filter(({ species }) =>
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
              species={plantImages.map(({ species }) => species)}
            />
            <FlatList<DisplayImage>
              contentContainerStyle={styles.plantContainer}
              data={matchingImages}
              // FlatList must be recreated when the number of columns changes.
              key={numColumns}
              numColumns={numColumns}
              keyExtractor={(item) => item.plant_id.toString()}
              renderItem={({ item }) => (
                <View>
                  <PlantImage imageUrl={item.img_url} plantId={item.plant_id} />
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
