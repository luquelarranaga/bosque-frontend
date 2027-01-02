import { useTheme } from "@/hooks/use-theme";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View } from "react-native";

/**
 * Everything inside fades into the colour at the bottom of the background the
 * further down the screen it is, as if it were sinking into it.
 */
export function SinkingView({ children }: { children: React.ReactNode }) {
  const { palette, colorScheme } = useTheme();
  const { end } = palette.backgroundGradient;

  return (
    <View style={styles.container}>
      {children}
      <LinearGradient
        // The same colour from see-through to almost solid.
        colors={
          colorScheme === "dark"
            ? [`${end}00`, `${end}73`, `${end}E6`]
            : // Softer, as the dark names are harder to read on this green.
              [`${end}00`, `${end}40`, `${end}CC`]
        }
        locations={[0.2, 0.6, 1]}
        style={styles.depth}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  depth: {
    ...StyleSheet.absoluteFillObject,
    // Lets touches through to what is underneath.
    pointerEvents: "none",
  },
});
