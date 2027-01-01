import LocationPicker from "@/components/LocationPicker";
import { PlantForm } from "@/components/PlantForm";
import { useTheme } from "@/hooks/use-theme";
import type { PlantSpecies } from "@/utils/plantMarker";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface PostPlantModalProp {
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

export function PostPlantModal({ setModalVisible }: PostPlantModalProp) {
  const { palette } = useTheme();

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [species, setSpecies] = useState<PlantSpecies | null>(null);

  const handleSaved = () => {
    alert("¡Planta guardada con éxito!");
    setModalVisible(false);
  };

  return (
    <View style={styles.centeredView}>
      <View style={[styles.modal, { backgroundColor: palette.modal }]}>
        <Pressable onPress={() => setModalVisible(false)}>
          <Text
            style={{
              color: palette.text,
              fontWeight: "bold",
              padding: 7,
            }}
          >
            X
          </Text>
        </Pressable>

        <PlantForm
          latitude={latitude}
          longitude={longitude}
          onSaved={handleSaved}
          onSpeciesChange={setSpecies}
        >
          <LocationPicker
            setLatitude={setLatitude}
            setLongitude={setLongitude}
            plantMarker={species?.image}
          />
        </PlantForm>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    alignItems: "center",
    width: "95%",
    maxWidth: 500,
    margin: 50,
    borderRadius: 5,
    paddingTop: 10,
  },
});
