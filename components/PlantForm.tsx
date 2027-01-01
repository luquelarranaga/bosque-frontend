import { ImagePickerList } from "@/components/ImagePickerList";
import { PlantTypePicker } from "@/components/PlantTypePicker";
import { useTheme } from "@/hooks/use-theme";
import { guessPlantType, PlantType } from "@/utils/plantType";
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
  /** Called with the type as it is guessed or chosen. */
  onTypeChange?: (type: PlantType) => void;
  /** Shown in the middle of the form, for choosing the location. */
  children?: React.ReactNode;
}

/** The fields of a new plant, and the button that saves it. */
export function PlantForm({
  latitude,
  longitude,
  onSaved,
  onTypeChange,
  children,
}: PlantFormProps) {
  const { palette } = useTheme();

  const [species, setSpecies] = useState("");
  const [chosenType, setChosenType] = useState<PlantType | null>(null);
  const [body, setBody] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selected, setSelected] = useState(false);

  // Suggest a type from the name until the user picks one.
  const plantType = chosenType ?? guessPlantType(species);

  useEffect(() => onTypeChange?.(plantType), [plantType, onTypeChange]);

  const handlePostPlant = async () => {
    if (
      !species ||
      images.length === 0 ||
      latitude === null ||
      longitude === null
    ) {
      alert("Por favor, añade una especie, una ubicación y al menos una foto.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { newPlant } = await postPlant({
        species,
        plant_type: plantType,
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
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: palette.textbox,
            color: palette.text,
            borderColor:
              species.length === 0 ? palette.textboxBorder : palette.textOkay,
          },
        ]}
        onChangeText={setSpecies}
        value={species}
        placeholder="especie"
        placeholderTextColor={palette.placeholderText}
      />

      <PlantTypePicker value={plantType} onChange={setChosenType} />

      {children}

      <TextInput
        style={[
          styles.multiline,
          {
            backgroundColor: palette.textbox,
            color: palette.text,
            borderColor:
              species.length === 0 ? palette.textboxBorder : palette.textOkay,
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
  input: {
    height: 40,
    width: "90%",
    fontStyle: "italic",
    margin: 5,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderWidth: 1,
  },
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
