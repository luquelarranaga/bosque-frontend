import { PlantTypePicker } from "@/components/PlantTypePicker";
import { Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { api } from "@/utils/api";
import { findPlantSpecies } from "@/utils/plantMarker";
import { getPlantType, PlantType } from "@/utils/plantType";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { LandPlant } from "./Plants";

interface PlantDetails {
  imageUrl: string | null;
  note: { body: string; log_date: string } | null;
}

interface PlantInfoCardProps {
  plant: LandPlant;
  onClose: () => void;
  onTypeChange: (plantId: number, type: PlantType) => void;
  onMove: () => void;
}

const formatDate = (date: string) => new Date(date).toLocaleDateString("en-GB");

/** Details of one plant. Give it a `key` so it starts afresh for each plant. */
export function PlantInfoCard({
  plant,
  onClose,
  onTypeChange,
  onMove,
}: PlantInfoCardProps) {
  const { palette } = useTheme();
  const [details, setDetails] = useState<PlantDetails | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    // A plant can have photos but no notes, or the other way round.
    Promise.allSettled([
      api.get<{ images: { img_url: string }[] }>(
        `/plants/${plant.plant_id}/images`,
      ),
      api.get<{ logs: { body: string; log_date: string }[] }>(
        `/plants/${plant.plant_id}/logs`,
      ),
    ]).then(([images, logs]) => {
      if (!isCurrent) return;
      setDetails({
        imageUrl:
          images.status === "fulfilled"
            ? (images.value.data.images[0]?.img_url ?? null)
            : null,
        note:
          logs.status === "fulfilled"
            ? (logs.value.data.logs[0] ?? null)
            : null,
      });
      if (images.status === "rejected" && logs.status === "rejected") {
        setError("No se pudieron cargar los detalles.");
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [plant.plant_id]);

  const handleTypeChange = async (type: PlantType) => {
    const previous = getPlantType(plant);
    if (type === previous) return;
    setError("");
    onTypeChange(plant.plant_id, type);
    try {
      await api.patch(`/plants/${plant.plant_id}`, { plant_type: type });
    } catch {
      onTypeChange(plant.plant_id, previous);
      setError("No se pudo guardar el tipo de planta.");
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: palette.modal }]}>
      <View style={styles.header}>
        <View style={styles.title}>
          <Text style={[Typography.labelHeading, { color: palette.text }]}>
            {plant.species}
          </Text>
          <Text style={{ color: palette.text, marginTop: 4 }}>
            {formatDate(plant.created_at)}
          </Text>
        </View>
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
        {!details && <ActivityIndicator color={palette.tint} />}
        {details?.imageUrl && (
          <Image
            source={{ uri: details.imageUrl }}
            style={styles.photo}
            contentFit="cover"
          />
        )}
        {details?.note && (
          <View style={[styles.note, { backgroundColor: palette.textbox }]}>
            <Text style={{ color: palette.text }}>{details.note.body}</Text>
            <Text style={[styles.noteDate, { color: palette.text }]}>
              última nota: {formatDate(details.note.log_date)}
            </Text>
          </View>
        )}
        {/* Known species have a model of their own, whatever their type. */}
        {!findPlantSpecies(plant.species) && (
          <PlantTypePicker
            value={getPlantType(plant)}
            onChange={handleTypeChange}
          />
        )}
        {error !== "" && <Text style={{ color: palette.text }}>{error}</Text>}
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={onMove}>
            <Text
              style={[
                styles.button,
                { backgroundColor: palette.button, color: palette.text },
              ]}
            >
              mover
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: "/plant",
                params: { plantId: plant.plant_id },
              })
            }
          >
            <Text
              style={[
                styles.button,
                { backgroundColor: palette.button, color: palette.text },
              ]}
            >
              ver planta
            </Text>
          </Pressable>
        </View>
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
    gap: 6,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  photo: {
    width: "90%",
    height: 160,
    borderRadius: 5,
  },
  note: {
    width: "90%",
    borderRadius: 5,
    padding: 10,
  },
  noteDate: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 5,
  },
  button: {
    fontSize: 15,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 4,
  },
});
