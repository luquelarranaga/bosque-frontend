import type { MapPlant } from "@/components/PlantMapModal";
import { Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { api } from "@/utils/api";
import { distanceBetween, LandPoint, toCoordinates } from "@/utils/land";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { LandPlant } from "./Plants";

interface MovePlantCardProps {
  /** The plant as saved, in its old spot. */
  plant: LandPlant;
  /** The new spot, once there is one. */
  position: LandPoint | null;
  isWalking: boolean;
  onSaved: (plant: MapPlant) => void;
  onCancel: () => void;
}

/** Confirms the new spot of a plant before saving it. */
export function MovePlantCard({
  plant,
  position,
  isWalking,
  onSaved,
  onCancel,
}: MovePlantCardProps) {
  const { palette } = useTheme();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!position) return;
    setIsSaving(true);
    setError("");
    try {
      const { data } = await api.patch<{ plant: MapPlant }>(
        `/plants/${plant.plant_id}`,
        toCoordinates(position),
      );
      onSaved(data.plant);
    } catch {
      setError("No se pudo guardar el nuevo sitio.");
      setIsSaving(false);
    }
  };

  const button = [
    styles.button,
    { backgroundColor: palette.button, color: palette.text },
  ];
  const instruction = isWalking
    ? "Ve al nuevo sitio y pulsa P."
    : "Haz clic en el nuevo sitio.";

  return (
    <View style={[styles.card, { backgroundColor: palette.modal }]}>
      <Text style={[Typography.labelHeading, { color: palette.text }]}>
        mover {plant.species}
      </Text>
      <Text style={{ color: palette.text }}>
        {position
          ? `A ${distanceBetween(position, plant.position)
              .toFixed(1)
              .replace(".", ",")} m de donde estaba.`
          : instruction}
      </Text>
      {error !== "" && <Text style={{ color: palette.text }}>{error}</Text>}
      {isSaving ? (
        <ActivityIndicator color={palette.tint} />
      ) : (
        <View style={styles.actions}>
          {position && (
            <Pressable accessibilityRole="button" onPress={handleSave}>
              <Text style={button}>guardar sitio</Text>
            </Pressable>
          )}
          <Pressable accessibilityRole="button" onPress={onCancel}>
            <Text style={button}>cancelar</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    top: 20,
    right: 20,
    width: 300,
    borderRadius: 8,
    padding: 15,
    gap: 10,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  button: {
    fontSize: 15,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
});
