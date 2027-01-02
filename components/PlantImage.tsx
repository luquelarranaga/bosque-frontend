import { MissingPhoto } from "@/components/MissingPhoto";
import { PlantButton } from "@/components/PlantButton";
import { PlantPhoto } from "@/components/PlantPhoto";
import { StyleSheet } from "react-native";

interface PlantImageProps {
  /** Null for plants without photos. */
  imageUrl: string | null;
  species: string;
  plantId: number;
}

export function PlantImage({ imageUrl, species, plantId }: PlantImageProps) {
  return (
    <PlantButton
      href={`/plant?plantId=${plantId}`}
      accessibilityLabel={imageUrl ? species : `${species}, sin foto`}
      style={styles.button}
    >
      {imageUrl ? (
        <PlantPhoto key={imageUrl} imageUrl={imageUrl} species={species} />
      ) : (
        <MissingPhoto species={species} />
      )}
    </PlantButton>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    margin: 10,
    width: 170,
    height: 170,
  },
});
