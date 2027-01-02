import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/hooks/use-theme";
import { getPlantMarker } from "@/utils/plantMarker";
import { Image, StyleSheet, Text, View } from "react-native";

interface MissingPhotoProps {
  species: string;
  label?: string;
}

/** Shown in the list of plants in place of a photo: the shape of the species. */
export function MissingPhoto({
  species,
  label = "sin foto",
}: MissingPhotoProps) {
  const { palette, colorScheme } = useTheme();

  return (
    <View style={styles.container}>
      <View>
        <Image
          source={getPlantMarker(species)}
          tintColor={colorScheme === "light" ? "#000000" : palette.text}
          style={styles.silhouette}
        />
        <View style={styles.camera}>
          <IconSymbol size={34} name="camera.fill" color="white" />
        </View>
      </View>
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  silhouette: {
    width: 125,
    height: 125,
    resizeMode: "contain",
    opacity: 0.2,
  },
  camera: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    marginTop: 6,
    fontFamily: "Inter",
    fontSize: 13,
  },
});
