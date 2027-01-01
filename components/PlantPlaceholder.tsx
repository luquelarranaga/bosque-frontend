import { useTheme } from "@/hooks/use-theme";
import { getPlantMarker } from "@/utils/plantMarker";
import { Image, StyleSheet, Text, View } from "react-native";

/** Shown in place of a photo: the drawing of the species, and its name. */
export function PlantPlaceholder({ species }: { species: string }) {
  const { palette } = useTheme();

  return (
    <View style={styles.container}>
      <Image source={getPlantMarker(species)} style={styles.drawing} />
      <Text numberOfLines={1} style={[styles.name, { color: palette.text }]}>
        {species}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 165,
    height: 165,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  drawing: {
    width: 110,
    height: 110,
    resizeMode: "contain",
  },
  name: {
    marginTop: 8,
    fontSize: 14,
    fontStyle: "italic",
  },
});
