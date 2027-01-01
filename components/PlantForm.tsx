import { ImagePickerList } from "@/components/ImagePickerList";
import { SpeciesPicker } from "@/components/SpeciesPicker";
import { useTheme } from "@/hooks/use-theme";
import type { PlantSpecies } from "@/utils/plantMarker";
import { postPlant } from "@/utils/postPlant";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { MapPlant } from "./PlantMapModal";

interface PlantFormProps {
  latitude: number | null;
  longitude: number | null;
  onSaved: (plant: MapPlant) => void;
  /** Called with the species as it is chosen, or null without one. */
  onSpeciesChange?: (species: PlantSpecies | null) => void;
  /** Shown in the middle of the form, for choosing the location. */
  children?: React.ReactNode;
}

/** The fields of a new plant, and the button that saves it. */
export function PlantForm({
  latitude,
  longitude,
  onSaved,
  onSpeciesChange,
  children,
}: PlantFormProps) {
  const { palette } = useTheme();

  const [species, setSpecies] = useState<PlantSpecies | null>(null);
  const [body, setBody] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selected, setSelected] = useState(false);

  useEffect(() => onSpeciesChange?.(species), [species, onSpeciesChange]);

  const handlePostPlant = async () => {
    if (
      !species ||
      images.length === 0 ||
      latitude === null ||
      longitude === null
    ) {
      alert(
        "Por favor, elige una especie de la lista, una ubicación y al menos una foto.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { newPlant } = await postPlant({
        species: species.name,
        plant_type: species.type,
        latitude,
        longitude,
        body,
        images,
      });
      onSaved(newPlant.plant);
    } catch {
      alert("Hubo un error al guardar la planta.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SpeciesPicker value={species} onChange={setSpecies} />

      {children}

      <TextInput
        style={[
          styles.multiline,
          {
            backgroundColor: palette.textbox,
            color: palette.text,
            borderColor: species ? palette.textOkay : palette.textboxBorder,
          },
        ]}
        onChangeText={setBody}
        value={body}
        placeholder="descripcion"
        placeholderTextColor={palette.placeholderText}
        multiline
        numberOfLines={4}
      />
      {selected && (
        <ScrollView horizontal style={[styles.imagePreviewContainer]}>
          {images.map((uri, index) => (
            <Image key={index} source={{ uri }} style={styles.image} />
          ))}
        </ScrollView>
      )}
      <View style={styles.imagePickerContainer}>
        <ImagePickerList
          images={images}
          onImagesSelected={setImages}
          setSelected={setSelected}
        />

        {isSubmitting ? (
          <ActivityIndicator size="large" color={palette.tint} />
        ) : (
          <Pressable onPress={handlePostPlant}>
            <Text
              style={[
                styles.buttonText,
                { backgroundColor: palette.button, color: palette.text },
              ]}
            >
              guardar
            </Text>
          </Pressable>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  multiline: {
    height: 170,
    width: "90%",
    fontStyle: "italic",
    margin: 5,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
  },
  imagePickerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "90%",
    alignContent: "center",
  },
  buttonText: {
    fontSize: 15,
    alignSelf: "center",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 5,
  },
  imagePreviewContainer: {
    width: "90%",
    maxHeight: 40,
    marginVertical: 10,
    marginHorizontal: 2.5,
  },
  image: {
    width: 40,
    height: 40,
    marginHorizontal: 5,
    borderRadius: 8,
  },
});
