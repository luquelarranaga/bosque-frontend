import { Breadcrumb } from "@/components/Breadcrumb";
import ErrorView from "@/components/ErrorView";
import { GradientBackground } from "@/components/GradientBackground";
import { PlantImage } from "@/components/PlantImage";
import { SinkingView } from "@/components/SinkingView";
import { Typography } from "@/constants/theme";
import { useCardGrid } from "@/hooks/use-card-grid";
import { useSpeciesGroups } from "@/hooks/use-species-groups";
import { useTheme } from "@/hooks/use-theme";
import { countPlants } from "@/utils/groupBySpecies";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

/** All the plants of one species. */
export default function SpeciesPlants() {
  const { palette } = useTheme();
  const { numColumns, headerStyle, contentStyle } = useCardGrid();
  const { groups, hasError } = useSpeciesGroups();
  const { species } = useLocalSearchParams<{ species: string }>();

  if (hasError) return <ErrorView />;

  // Missing once its last plant is deleted.
  const group = groups?.find(({ key }) => key === species);

  return (
    <SafeAreaProvider>
      <GradientBackground>
        <SafeAreaView
          edges={["top", "left", "right"]}
          style={styles.safeArea}
        >
          <View style={headerStyle}>
            <Breadcrumb species={group?.name} />
            {group && (
              <Text
                numberOfLines={1}
                style={[styles.details, { color: palette.text }]}
              >
                {group.scientificName && (
                  <Text style={styles.scientificName}>
                    {group.scientificName} ·{" "}
                  </Text>
                )}
                {countPlants(group.plants.length)}
              </Text>
            )}
          </View>
          {!groups ? (
            <View style={styles.centred}>
              <ActivityIndicator size="large" color={palette.tint} />
            </View>
          ) : !group ? (
            <View style={styles.centred}>
              <Text style={[Typography.body, { color: palette.text }]}>
                No hay plantas de esta especie.
              </Text>
            </View>
          ) : (
            <SinkingView>
              <FlatList
                contentContainerStyle={contentStyle}
                data={group.plants}
                // FlatList must be recreated when the number of columns changes.
                key={numColumns}
                numColumns={numColumns}
                keyExtractor={(item) => item.plant_id.toString()}
                renderItem={({ item }) => (
                  <PlantImage
                    imageUrl={item.imageUrl}
                    species={item.species}
                    plantId={item.plant_id}
                  />
                )}
              />
            </SinkingView>
          )}
        </SafeAreaView>
      </GradientBackground>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  details: {
    marginTop: 4,
    marginBottom: 6,
    fontFamily: "Inter",
    fontSize: 14,
  },
  scientificName: {
    fontStyle: "italic",
  },
  centred: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
