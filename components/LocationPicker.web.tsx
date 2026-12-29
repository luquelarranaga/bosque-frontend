import { SatelliteMap } from "@/components/SatelliteMap";
import { useTheme } from "@/hooks/use-theme";
import { icon, type LatLng } from "leaflet";
import React, { useEffect, useState } from "react";
import { Marker, useMap, useMapEvents } from "react-leaflet";
import { StyleSheet, Text, View } from "react-native";

const treeIcon = icon({
  iconUrl: require("@/assets/images/3D-tree.png").uri,
  iconSize: [70, 70],
});

interface LocationPickerProps {
  setLatitude: React.Dispatch<React.SetStateAction<number | null>>;
  setLongitude: React.Dispatch<React.SetStateAction<number | null>>;
}

/** Keeps a marker in the middle of the map and reports where it is. */
function CentreMarker({ setLatitude, setLongitude }: LocationPickerProps) {
  const map = useMap();
  const [centre, setCentre] = useState<LatLng>(() => map.getCenter());

  useMapEvents({ move: () => setCentre(map.getCenter()) });

  useEffect(() => {
    setLatitude(centre.lat);
    setLongitude(centre.lng);
  }, [centre, setLatitude, setLongitude]);

  return <Marker position={centre} icon={treeIcon} interactive={false} />;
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
