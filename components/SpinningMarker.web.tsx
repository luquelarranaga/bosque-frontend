import {
  FlatSpinningMarker,
  SpinningMarkerProps,
} from "@/components/FlatSpinningMarker";
import { findPlantSpecies } from "@/utils/plantMarker";
import React, { lazy, Suspense } from "react";
import { Image } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

// Loaded only when needed: the 3D code is large.
const ModelMarker = lazy(() => import("@/components/land/ModelMarker"));

/** Browser version: the plant of the marker in 3D, slowly turning. */
export function SpinningMarker({ species, size }: SpinningMarkerProps) {
  const isStill = useReducedMotion();
  const known = findPlantSpecies(species);

  if (!known) return <FlatSpinningMarker species={species} size={size} />;

  const picture = (
    <Image
      source={known.image}
      style={{ width: size, height: size, resizeMode: "contain" }}
    />
  );
  if (isStill) return picture;

  return (
    <Suspense fallback={picture}>
      <ModelMarker species={species} size={size} picture={picture} />
    </Suspense>
  );
}
