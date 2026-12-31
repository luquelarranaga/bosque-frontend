import { useTheme } from "@/hooks/use-theme";
import React, { CSSProperties, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

export type LandMode = "aerial" | "placing" | "walking";

/** `choosing` and `carrying` are for picking a plant's spot. */
export type ControlsMode = LandMode | "choosing" | "carrying";

/** Mouse and touchpad controls from above, keyboard controls on foot. */
const CONTROLS: Record<ControlsMode, [keys: string[], action: string][]> = {
  aerial: [
    [["arrastrar"], "girar la vista"],
    [["rueda", "dos dedos"], "acercar o alejar"],
    [["clic"], "ver una planta"],
  ],
  placing: [[["clic"], "soltar a la persona"]],
  walking: [
    [["←", "↑", "↓", "→"], "andar"],
    [["Mayús"], "correr"],
    [["W", "A", "S", "D"], "mirar alrededor"],
    [["+", "−"], "acercar o alejar"],
    [["E"], "ver una planta"],
    [["P"], "plantar aquí"],
    [["Esc"], "vista aérea"],
  ],
  choosing: [
    [["clic"], "elegir el sitio"],
    [["arrastrar"], "girar la vista"],
    [["rueda", "dos dedos"], "acercar o alejar"],
  ],
  carrying: [
    [["←", "↑", "↓", "→"], "andar"],
    [["Mayús"], "correr"],
    [["W", "A", "S", "D"], "mirar alrededor"],
    [["+", "−"], "acercar o alejar"],
    [["P"], "poner la planta aquí"],
    [["Esc"], "cancelar"],
  ],
};

const MODES = Object.keys(CONTROLS) as ControlsMode[];

type Size = { width: number; height: number };

function ControlsList({ mode }: { mode: ControlsMode }) {
  const { palette } = useTheme();
  const keyStyle = [
    styles.key,
    {
      color: palette.text,
      backgroundColor: palette.textbox,
      borderColor: palette.textboxBorder,
    },
  ];

  return (
    <View style={styles.list}>
      <View style={styles.column}>
        {CONTROLS[mode].map(([keys, action]) => (
          <View key={action} style={styles.row}>
            {keys.map((key) => (
              <Text key={key} style={keyStyle}>
                {key}
              </Text>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.column}>
        {CONTROLS[mode].map(([, action]) => (
          <View key={action} style={styles.row}>
            <Text
              numberOfLines={1}
              style={[styles.action, { color: palette.text }]}
            >
              {action}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * The controls in the bottom left corner. Every list is always there, so the
 * box can grow or shrink to the next one while they fade into each other.
 */
export function ControlsHelp({ mode }: { mode: ControlsMode }) {
  const { palette } = useTheme();
  // On smaller windows, sit above the tab bar instead of beside it.
  const isBesideTabBar = useWindowDimensions().width >= 1040;
  const [sizes, setSizes] = useState<Partial<Record<ControlsMode, Size>>>({});
  const [isStill] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const box: CSSProperties = {
    ...boxStyle,
    ...sizes[mode],
    bottom: isBesideTabBar ? 20 : 105,
    backgroundColor: palette.modal,
    transition: isStill
      ? "none"
      : "width 380ms cubic-bezier(0.4, 0, 0.2, 1), height 380ms cubic-bezier(0.4, 0, 0.2, 1)",
  };

  return (
    <div style={box}>
      {MODES.map((name) => {
        const isShown = name === mode;
        // The old list leaves first, so the two are never read at once.
        const fade = isShown ? "opacity 220ms ease 160ms" : "opacity 140ms ease";
        return (
          <div
            key={name}
            aria-hidden={!isShown}
            style={{
              ...listStyle,
              opacity: isShown ? 1 : 0,
              transition: isStill ? "none" : fade,
            }}
          >
            <View
              onLayout={({ nativeEvent: { layout } }) =>
                setSizes((current) => ({
                  ...current,
                  [name]: { width: layout.width, height: layout.height },
                }))
              }
            >
              <ControlsList mode={name} />
            </View>
          </div>
        );
      })}
    </div>
  );
}

const boxStyle: CSSProperties = {
  position: "absolute",
  left: 20,
  borderRadius: 8,
  overflow: "hidden",
  pointerEvents: "none",
};

const listStyle: CSSProperties = {
  position: "absolute",
  left: 0,
  bottom: 0,
  width: "max-content",
};

const styles = StyleSheet.create({
  list: {
    flexDirection: "row",
    gap: 12,
    padding: 12,
  },
  column: {
    gap: 7,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    height: 22,
    gap: 3,
  },
  key: {
    minWidth: 24,
    textAlign: "center",
    fontSize: 12,
    lineHeight: 16,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  action: {
    fontSize: 13,
  },
});
