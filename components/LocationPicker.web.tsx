import { SatelliteMap } from "@/components/SatelliteMap";
import { useTheme } from "@/hooks/use-theme";
import { icon, type LatLng } from "leaflet";
import React, { useEffect, useMemo, useState } from "react";
import { Marker, useMap, useMapEvents } from "react-leaflet";
import { ImageSourcePropType, StyleSheet, Text, View } from "react-native";

const TREE: ImageSourcePropType = require("@/assets/images/3D-tree.png");

const markerIcon = (image: ImageSourcePropType) =>
  icon({ iconUrl: (image as { uri: string }).uri, iconSize: [70, 70] });

interface LocationPickerProps {
  setLatitude: React.Dispatch<React.SetStateAction<number | null>>;
  setLongitude: React.Dispatch<React.SetStateAction<number | null>>;
  /** The marker of the chosen species. */
  plantMarker?: ImageSourcePropType;
}

/** Keeps a marker in the middle of the map and reports where it is. */
function CentreMarker({
  setLatitude,
  setLongitude,
  plantMarker = TREE,
}: LocationPickerProps) {
  const map = useMap();
  const [centre, setCentre] = useState<LatLng>(() => map.getCenter());
  const plantIcon = useMemo(() => markerIcon(plantMarker), [plantMarker]);

  useMapEvents({ move: () => setCentre(map.getCenter()) });

  useEffect(() => {
    setLatitude(centre.lat);
    setLongitude(centre.lng);
  }, [centre, setLatitude, setLongitude]);

  return <Marker position={centre} icon={plantIcon} interactive={false} />;
}

// Browser version. Phones use LocationPicker.tsx instead.
export default function LocationPicker(props: LocationPickerProps) {
  const { palette } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.hint, { color: palette.text }]}>
        Mueve el mapa para seleccionar tu ubicacion
      </Text>
      <View style={styles.map}>
        <SatelliteMap zoom={19}>
          <CentreMarker {...props} />
        </SatelliteMap>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "90%",
  },
  map: {
    height: 250,
    marginVertical: 2,
    borderRadius: 8,
    overflow: "hidden",
  },
  hint: {
    fontSize: 12,
    marginTop: 8,
    opacity: 0.8,
    textAlign: "center",
  },
});
