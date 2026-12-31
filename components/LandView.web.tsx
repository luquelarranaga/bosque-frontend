import { useTheme } from "@/hooks/use-theme";
import React, { lazy, Suspense } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

// Loaded only when opened: the 3D code is large.
const LandScene = lazy(() => import("@/components/land/LandScene"));

// Browser version. Phones use LandView.tsx instead.
export function LandView() {
  const { palette } = useTheme();

  return (
    <Suspense
      fallback={
        <View style={[styles.loading, { backgroundColor: palette.background }]}>
          <ActivityIndicator size="large" color={palette.tint} />
        </View>
      }
    >
      <LandScene />
    </Suspense>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
