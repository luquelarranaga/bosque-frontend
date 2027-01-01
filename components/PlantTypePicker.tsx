import { useTheme } from "@/hooks/use-theme";
import { PLANT_TYPES, PlantType } from "@/utils/plantType";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface PlantTypePickerProps {
  value: PlantType;
  onChange: (type: PlantType) => void;
}

export function PlantTypePicker({ value, onChange }: PlantTypePickerProps) {
  const { palette } = useTheme();

  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {PLANT_TYPES.map((type) => {
        const isSelected = type.value === value;
        return (
          <Pressable
            key={type.value}
            onPress={() => onChange(type.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            aria-checked={isSelected}
            style={[
              styles.option,
              {
                backgroundColor: isSelected ? palette.button : palette.textbox,
                borderColor: isSelected
                  ? palette.textOkay
                  : palette.textboxBorder,
              },
            ]}
          >
            <Text style={{ color: palette.text }}>{type.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 6,
    width: "90%",
    marginVertical: 5,
  },
  option: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
  },
});
