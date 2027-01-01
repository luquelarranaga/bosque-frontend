import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  View,
} from "react-native";

import { GradientBackground } from "@/components/GradientBackground";
import { MapPlant, PlantMapModal } from "@/components/PlantMapModal";
import { PlantsMap } from "@/components/PlantsMap";
import { useTheme } from "@/hooks/use-theme";
import { api } from "@/utils/api";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function Map() {
  const { palette } = useTheme();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [plants, setPlants] = useState<MapPlant[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<MapPlant | null>(null);

  // Also runs when coming back, so new and moved plants show up.
  useFocusEffect(
    useCallback(() => {
      async function getPlants() {
        try {
          const { data } = await api.get<{ plants: MapPlant[] }>("/plants");
          setPlants(data.plants);
        } catch (err) {
          console.log(err);
        } finally {
          setIsLoading(false);
        }
      }
      getPlants();
    }, []),
  );

  return (
    <SafeAreaProvider>
      <GradientBackground>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={palette.tint} />
          </View>
        ) : (
          <PlantsMap plants={plants} onSelectPlant={setSelectedPlant} />
        )}
        <Modal
          animationType="slide"
          transparent={true}
          visible={selectedPlant !== null}
          onRequestClose={() => setSelectedPlant(null)}
        >
          {selectedPlant && (
            <PlantMapModal
              plant={selectedPlant}
              setModalVisible={(visible) => {
                if (!visible) setSelectedPlant(null);
              }}
            />
          )}
        </Modal>
      </GradientBackground>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
