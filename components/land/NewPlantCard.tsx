import { PlantForm } from "@/components/PlantForm";
import type { MapPlant } from "@/components/PlantMapModal";
import { Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { LandPoint, toCoordinates } from "@/utils/land";
import type { PlantSpecies } from "@/utils/plantMarker";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

interface NewPlantCardProps {
  position: LandPoint;
  onSpeciesChange: (species: PlantSpecies | null) => void;
  onSaved: (plant: MapPlant) => void;
  onClose: () => void;
}

/** The form for a plant whose spot has been chosen on the land. */
export function NewPlantCard({
  position,
  onSpeciesChange,
  onSaved,
  onClose,
}: NewPlantCardProps) {
  const { palette } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: palette.modal }]}>
      <View style={styles.header}>
        <Text
          style={[
            Typography.labelHeading,
            styles.title,
            { color: palette.text },
          ]}
        >
          nueva planta
        </Text>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="cerrar"
          style={styles.close}
        >
          <Text style={{ color: palette.text, fontWeight: "bold" }}>X</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <PlantForm
          {...toCoordinates(position)}
          onSpeciesChange={onSpeciesChange}
          onSaved={onSaved}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    top: 20,
    right: 20,
    width: 300,
    maxHeight: "80%",
    borderRadius: 8,
    paddingBottom: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    paddingBottom: 8,
  },
  title: {
    flex: 1,
  },
  close: {
    padding: 5,
  },
  content: {
    alignItems: "center",
  },
});
