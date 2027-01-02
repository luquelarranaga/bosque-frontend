import { MissingPhoto } from "@/components/MissingPhoto";
import { getThumbnail } from "@/utils/thumbnail";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

interface PlantPhotoProps {
  imageUrl: string;
  species: string;
}

/** A plant's photo, with the shape of its species until it can be seen. */
export function PlantPhoto({ imageUrl, species }: PlantPhotoProps) {
  // If the small copy can't be loaded, the original still might.
  const urls = [...new Set([getThumbnail(imageUrl), imageUrl])];
  const [failures, setFailures] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const url = urls[failures];
  if (!url) return <MissingPhoto species={species} label="foto no disponible" />;

  return (
    <View style={styles.container}>
      {!isLoaded && <MissingPhoto species={species} label="cargando foto…" />}
      <Image
        key={url}
        source={{ uri: url }}
        onLoad={() => setIsLoaded(true)}
        onError={() => setFailures(failures + 1)}
        style={[styles.photo, !isLoaded && styles.hidden]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 165,
    height: 165,
    alignItems: "center",
    justifyContent: "center",
  },
  photo: {
    position: "absolute",
    resizeMode: "cover",
    width: 165,
    height: 165,
    borderRadius: 8,
  },
  hidden: {
    opacity: 0,
  },
});
