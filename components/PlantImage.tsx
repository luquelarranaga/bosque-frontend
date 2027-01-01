import { Link } from "@react-navigation/native";
import { PlantPlaceholder } from "@/components/PlantPlaceholder";
import { Image, StyleSheet, View } from "react-native";

interface PlantImageProps {
  /** Null for plants without photos. */
  imageUrl: string | null;
  species: string;
  plantId: number;
}

export function PlantImage({ imageUrl, species, plantId }: PlantImageProps) {
  return (
    <View style={styles.cardContainer}>
      <Link screen="plant" params={{ plantId }}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.displayImage} />
        ) : (
          <PlantPlaceholder species={species} />
        )}
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#574f4941",
    borderRadius: 8,
    marginVertical: 10,
    alignItems: "center",
    marginHorizontal: 10,
    width: 170,
    height: 170,
    padding: 5,
  },
  displayImage: {
    resizeMode: "cover",
    width: 165,
    height: 165,
    borderRadius: 8,
  },
});
