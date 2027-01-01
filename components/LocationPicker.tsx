import { useTheme } from "@/hooks/use-theme";
import * as Location from "expo-location";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, { Marker, Region } from "react-native-maps";

interface LocationPickerProps {
  setLatitude: React.Dispatch<React.SetStateAction<number | null>>;
  setLongitude: React.Dispatch<React.SetStateAction<number | null>>;
  /** The marker of the chosen species. */
  plantMarker?: ImageSourcePropType;
}

const HOUSE: Region = {
  latitude: 38.13108,
  longitude: -4.776098,
  latitudeDelta: 0.0005,
  longitudeDelta: 0.0005,
};

/** Further than this from the house, the phone isn't on the land. */
const NEARBY_METRES = 400;
/** GPS readings vaguer than this aren't good enough to place a plant. */
const VAGUE_METRES = 50;

const metresFromHouse = (latitude: number, longitude: number) =>
  Math.hypot(
    (latitude - HOUSE.latitude) * 111000,
    (longitude - HOUSE.longitude) * 87700,
  );

type Status =
  | "searching"
  | "found"
  | "chosen"
  | "vague"
  | "far"
  | "denied"
  | "failed";

const HINTS: Record<Exclude<Status, "found">, string> = {
  searching: "Buscando tu ubicación…",
  chosen: "Ubicación elegida en el mapa",
  vague: "Ubicación poco precisa. Mueve el mapa para elegir el sitio",
  far: "No estás en el terreno. Mueve el mapa para elegir el sitio",
  denied: "Sin permiso de ubicación. Mueve el mapa para elegir el sitio",
  failed: "No se encuentra tu ubicación. Mueve el mapa para elegir el sitio",
};

// Phone version. Browsers use LocationPicker.web.tsx instead.
export default function LocationPicker({
  setLatitude,
  setLongitude,
  plantMarker,
}: LocationPickerProps) {
  const { palette } = useTheme();
  const map = useRef<MapView>(null);
  const watcher = useRef<Location.LocationSubscription | null>(null);
  // Changes whenever an ongoing search should be ignored.
  const search = useRef(0);
  const hasMovedMap = useRef(false);

  const [status, setStatus] = useState<Status>("searching");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [marker, setMarker] = useState({
    latitude: HOUSE.latitude,
    longitude: HOUSE.longitude,
  });

  const stopSearching = useCallback(() => {
    search.current += 1;
    watcher.current?.remove();
    watcher.current = null;
  }, []);

  const showReading = useCallback(
    ({ coords }: Location.LocationObject) => {
      const { latitude, longitude } = coords;
      // Keep a good reading if the next ones are worse.
      const report = (problem: Status) =>
        setStatus((current) => (current === "found" ? current : problem));
      if (metresFromHouse(latitude, longitude) > NEARBY_METRES) {
        report("far");
        return;
      }
      if (coords.accuracy === null || coords.accuracy > VAGUE_METRES) {
        report("vague");
        return;
      }
      setStatus("found");
      setAccuracy(coords.accuracy);
      setMarker({ latitude, longitude });
      setLatitude(latitude);
      setLongitude(longitude);
      map.current?.animateCamera(
        { center: { latitude, longitude } },
        { duration: 400 },
      );
    },
    [setLatitude, setLongitude],
  );

  /** Follows the phone, as GPS gets more precise over the first seconds. */
  const findMe = useCallback(async () => {
    stopSearching();
    const thisSearch = search.current;
    const isCurrent = () => search.current === thisSearch;
    hasMovedMap.current = false;
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!isCurrent()) return;
      if (!granted) {
        setStatus("denied");
        return;
      }
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Highest,
          timeInterval: 1000,
          distanceInterval: 0,
        },
        (reading) => isCurrent() && showReading(reading),
      );
      if (isCurrent()) watcher.current = subscription;
      else subscription.remove();
    } catch {
      if (isCurrent()) setStatus("failed");
    }
  }, [showReading, stopSearching]);

  useEffect(() => {
    // Starts the GPS, and reports back once the phone answers.
    findMe();
    return stopSearching;
  }, [findMe, stopSearching]);

  const handleDrag = () => {
    if (hasMovedMap.current) return;
    hasMovedMap.current = true;
    stopSearching();
    setStatus("chosen");
  };

  const handleRegionChange = ({ latitude, longitude }: Region) => {
    // The map also moves by itself, to show the phone's position.
    if (!hasMovedMap.current) return;
    setMarker({ latitude, longitude });
    setLatitude(latitude);
    setLongitude(longitude);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.hint, { color: palette.text }]}>
        {status === "found"
          ? `Tu ubicación (±${Math.max(1, Math.round(accuracy ?? 0))} m). Mueve el mapa para ajustarla`
          : HINTS[status]}
      </Text>
      <View style={styles.mapFrame}>
        <MapView
          ref={map}
          style={styles.map}
          initialRegion={HOUSE}
          onPanDrag={handleDrag}
          onRegionChange={handleRegionChange}
          onRegionChangeComplete={handleRegionChange}
          mapType="satellite"
          showsUserLocation
          showsMyLocationButton={false}
          pitchEnabled={false}
          rotateEnabled={false}
        >
          {plantMarker ? (
            <Marker key="plant" coordinate={marker}>
              <Image source={plantMarker} style={styles.plantMarker} />
            </Marker>
          ) : (
            <Marker key="pin" coordinate={marker} />
          )}
        </MapView>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setStatus("searching");
            findMe();
          }}
          style={[styles.findMe, { backgroundColor: palette.button }]}
        >
          <Text style={{ color: palette.text }}>mi ubicación</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "90%",
    height: "45%",
  },
  mapFrame: {
    flex: 1,
    marginVertical: 2,
    borderRadius: 8,
    overflow: "hidden",
  },
  map: {
    flex: 1,
  },
  plantMarker: {
    width: 70,
    height: 70,
  },
  findMe: {
    position: "absolute",
    right: 8,
    bottom: 8,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  hint: {
    fontSize: 12,
    marginTop: 8,
    opacity: 0.8,
    textAlign: "center",
  },
});
