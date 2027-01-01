import { MapPlant } from "@/components/PlantMapModal";
import { getPlantMarker } from "@/utils/plantMarker";
import { Image, Pressable, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";

export interface PlantsMapProps {
  plants: MapPlant[];
  onSelectPlant: (plant: MapPlant) => void;
}

// Phone version. Browsers use PlantsMap.web.tsx instead.
export function PlantsMap({ plants, onSelectPlant }: PlantsMapProps) {
  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: 38.13108,
        longitude: -4.776098,
        latitudeDelta: 0.002,
        longitudeDelta: 0.001,
      }}
      mapType="satellite"
    >
      {plants.map((plant) => (
        <Marker
          key={plant.plant_id}
          coordinate={{
            latitude: plant.latitude,
            longitude: plant.longitude,
          }}
          tracksViewChanges={false}
        >
          <Pressable onPress={() => onSelectPlant(plant)}>
            <Image
              source={getPlantMarker(plant.species)}
              style={styles.marker}
            />
          </Pressable>
        </Marker>
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  marker: {
    width: 70,
    height: 70,
  },
});
