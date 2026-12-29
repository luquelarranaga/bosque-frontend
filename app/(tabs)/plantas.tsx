import ErrorView from "@/components/ErrorView";
import { GradientBackground } from "@/components/GradientBackground";
import { PlantImage } from "@/components/PlantImage";
import { useTheme } from "@/hooks/use-theme";
import { api } from "@/utils/api";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TextInput,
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

  const arrayholder = React.useRef<DisplayImage[]>([]);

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
          const { displayImages } = data;
          setPlantImages(displayImages);
          arrayholder.current = data.displayImages;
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

  const handleSearch = (text: string) => {
    setSearch(text);
    const updatedData = arrayholder.current.filter((item) => {
      return item.species.toUpperCase().includes(text.toUpperCase());
    });
    setPlantImages(updatedData);
  };

  return (
    <SafeAreaProvider>
      <GradientBackground>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={palette.tint} />
          </View>
        ) : (
          <SafeAreaView style={styles.safeArea}>
            <TextInput
              style={styles.searchBar}
              placeholder="Buscar especies..."
              value={search}
              onChangeText={handleSearch}
            />
            <FlatList<DisplayImage>
              contentContainerStyle={styles.plantContainer}
              data={plantImages}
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
  searchBar: {
    height: 40,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "white",
    marginLeft: 30,
    marginRight: 30,
    marginTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
