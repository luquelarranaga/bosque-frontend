import { Breadcrumb } from "@/components/Breadcrumb";
import ErrorView from "@/components/ErrorView";
import { GradientBackground } from "@/components/GradientBackground";
import { SinkingView } from "@/components/SinkingView";
import { SpeciesButton } from "@/components/SpeciesButton";
import { SpeciesSearchBar } from "@/components/SpeciesSearchBar";
import { useCardGrid } from "@/hooks/use-card-grid";
import { useSpeciesGroups } from "@/hooks/use-species-groups";
import { useTheme } from "@/hooks/use-theme";
import { matchesSearch } from "@/utils/searchSpecies";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function Plantas() {
  const { palette } = useTheme();
  const { numColumns, cardWidth, headerStyle, contentStyle } = useCardGrid();
  const { groups, hasError } = useSpeciesGroups();
  const [search, setSearch] = useState("");

  if (hasError) return <ErrorView />;

  // Also finds a species by its scientific name or the names its plants were
  // saved with.
  const matchingGroups = groups?.filter(({ name, scientificName, plants }) =>
    [name, scientificName ?? "", ...plants.map(({ species }) => species)].some(
      (text) => matchesSearch(text, search),
    ),
  );

  return (
    <SafeAreaProvider>
      <GradientBackground>
        {!groups ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={palette.tint} />
          </View>
        ) : (
          <SafeAreaView
            edges={["top", "left", "right"]}
            style={styles.safeArea}
          >
            <View style={headerStyle}>
              <Breadcrumb isRoot />
              <SpeciesSearchBar
                value={search}
                onChange={setSearch}
                species={groups.map(({ name }) => name)}
              />
            </View>
            <SinkingView>
              <FlatList
                contentContainerStyle={contentStyle}
                data={matchingGroups}
                // FlatList must be recreated when the number of columns changes.
                key={numColumns}
                numColumns={numColumns}
                keyExtractor={({ key }) => key}
                renderItem={({ item }) => (
                  <SpeciesButton
                    speciesKey={item.key}
                    name={item.name}
                    plantCount={item.plants.length}
                    width={cardWidth}
                  />
                )}
              />
            </SinkingView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
