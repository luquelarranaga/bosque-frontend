import type { PlantsMapProps } from "@/components/PlantsMap";
import { SatelliteMap } from "@/components/SatelliteMap";
import { icon } from "leaflet";
import { Marker } from "react-leaflet";
import { View } from "react-native";

const treeIcon = icon({
  iconUrl: require("@/assets/images/3D-tree.png").uri,
  iconSize: [70, 70],
});

// Browser version. Phones use PlantsMap.tsx instead.
export function PlantsMap({ plants, onSelectPlant }: PlantsMapProps) {
  return (
    <View style={{ flex: 1 }}>
      <SatelliteMap zoom={18}>
        {plants.map((plant) => (
          <Marker
            key={plant.plant_id}
            position={[plant.latitude, plant.longitude]}
            icon={treeIcon}
            title={plant.species}
            eventHandlers={{ click: () => onSelectPlant(plant) }}
          />
        ))}
      </SatelliteMap>
    </View>
  );
}
