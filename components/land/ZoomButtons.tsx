import { useTheme } from "@/hooks/use-theme";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { pressZoom, releaseZoom } from "./zoom";

const BUTTONS = [
  { sign: "+", label: "acercar", direction: 1 },
  { sign: "−", label: "alejar", direction: -1 },
] as const;

/**
 * On web, a very quick click only sends onPressIn and onPressOut when there
 * is an onPress as well.
 */
const countQuickPress = () => {};

/** Press once for a small step, or hold to keep zooming. */
export function ZoomButtons() {
  const { palette } = useTheme();
  useEffect(() => releaseZoom, []);

  return (
    <View style={[styles.panel, { backgroundColor: palette.modal }]}>
      {BUTTONS.map(({ sign, label, direction }) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPressIn={() => pressZoom(direction)}
          onPressOut={releaseZoom}
          onPress={countQuickPress}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: palette.button, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text
            selectable={false}
            style={[styles.sign, { color: palette.text }]}
          >
            {sign}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    right: 20,
    bottom: 20,
    borderRadius: 8,
    padding: 8,
    gap: 6,
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  sign: {
    fontSize: 22,
    lineHeight: 26,
  },
});
