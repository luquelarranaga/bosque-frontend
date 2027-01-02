import { SpeciesGroupsProvider } from "@/hooks/use-species-groups";
import { Stack } from "expo-router";

export const unstable_settings = {
  // So there is a way back to the grid when a species is opened from its address.
  initialRouteName: "index",
};

export default function PlantasLayout() {
  return (
    <SpeciesGroupsProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SpeciesGroupsProvider>
  );
}
