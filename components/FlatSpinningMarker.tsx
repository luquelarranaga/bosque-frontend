import { getPlantMarker } from "@/utils/plantMarker";
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

/** How long a marker takes to go round once, in milliseconds. */
export const SPIN_TIME = 12000;

export interface SpinningMarkerProps {
  species: string;
  size: number;
}

/** The picture of the marker, turning like a card. */
export function FlatSpinningMarker({ species, size }: SpinningMarkerProps) {
  const angle = useSharedValue(0);

  useEffect(() => {
    // Stays still if the device is set to reduce motion.
    angle.value = withRepeat(
      withTiming(360, { duration: SPIN_TIME, easing: Easing.linear }),
      -1,
    );
  }, [angle]);

  const spin = useAnimatedStyle(() => ({
    transform: [{ perspective: 600 }, { rotateY: `${angle.value}deg` }],
  }));

  return (
    <Animated.Image
      source={getPlantMarker(species)}
      style={[styles.picture, { width: size, height: size }, spin]}
    />
  );
}

const styles = StyleSheet.create({
  picture: {
    resizeMode: "contain",
  },
});
