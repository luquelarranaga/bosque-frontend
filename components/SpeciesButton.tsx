import { PlantButton } from "@/components/PlantButton";
import { SpinningMarker } from "@/components/SpinningMarker";
import { useTheme } from "@/hooks/use-theme";
import { countPlants } from "@/utils/groupBySpecies";
import React from "react";
import { StyleSheet, Text } from "react-native";

interface SpeciesButtonProps {
  speciesKey: string;
  name: string;
  plantCount: number;
  width: number;
}

/** The marker of a species, which opens the list of its plants. */
export function SpeciesButton({
  speciesKey,
  name,
  plantCount,
  width,
}: SpeciesButtonProps) {
  const { palette } = useTheme();

  return (
    <PlantButton
      href={`/plantas/${speciesKey}`}
      accessibilityLabel={`${name}, ${countPlants(plantCount)}`}
      style={[styles.button, { width }]}
      caption={
        <>
          <Text numberOfLines={1} style={[styles.name, { color: palette.text }]}>
            {name}
          </Text>
          <Text style={[styles.count, { color: palette.text }]}>
            {countPlants(plantCount)}
          </Text>
        </>
      }
    >
      <SpinningMarker species={name} size={110} />
    </PlantButton>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    height: 180,
    margin: 10,
    padding: 8,
  },
  name: {
    marginTop: 8,
    fontFamily: "Inter",
    fontSize: 15,
  },
  count: {
    marginTop: 2,
    fontFamily: "Inter",
    fontSize: 12,
    opacity: 0.8,
  },
});
