import { useTheme } from "@/hooks/use-theme";
import { PlantSpecies, searchPlantSpecies } from "@/utils/plantMarker";
import React, { useRef, useState } from "react";
import {
  BlurEvent,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const ROW_HEIGHT = 52;
// Half a row shows at the bottom, so it is clear there are more.
const LIST_HEIGHT = ROW_HEIGHT * 4.5;

interface SpeciesPickerProps {
  value: PlantSpecies | null;
  /** Called with null when the text no longer is the chosen species. */
  onChange: (species: PlantSpecies | null) => void;
}

/** A text box that only accepts one of the species in its dropdown. */
export function SpeciesPicker({ value, onChange }: SpeciesPickerProps) {
  const { palette, colorScheme } = useTheme();
  const input = useRef<TextInput>(null);
  const dropdown = useRef<View>(null);
  const list = useRef<ScrollView>(null);

  const [text, setText] = useState(value?.name ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // With a species chosen, show them all again so it can be changed.
  const options = isOpen ? searchPlantSpecies(value ? "" : text) : [];

  const open = () => {
    setActiveIndex(0);
    setIsOpen(true);
  };

  const handleChangeText = (newText: string) => {
    setText(newText);
    if (value) onChange(null);
    open();
    list.current?.scrollTo({ y: 0, animated: false });
  };

  const handleSelect = (species: PlantSpecies) => {
    setText(species.name);
    onChange(species);
    setIsOpen(false);
    input.current?.blur();
  };

  const handleBlur = (event: BlurEvent) => {
    // In browsers, pressing an option takes the focus before the press
    // counts, so the dropdown has to stay until then.
    const { relatedTarget } = event.nativeEvent as unknown as {
      relatedTarget?: Node | null;
    };
    const box = dropdown.current as unknown as Node | null;
    if (relatedTarget && box?.contains(relatedTarget)) return;
    setIsOpen(false);
  };

  const moveTo = (index: number) => {
    if (index < 0 || index >= options.length) return;
    setActiveIndex(index);
    // Keep the active option in the middle of the list.
    list.current?.scrollTo({
      y: Math.max(0, (index + 0.5) * ROW_HEIGHT - LIST_HEIGHT / 2),
      animated: false,
    });
  };

  const handleKeyPress = (event: {
    nativeEvent: { key: string };
    preventDefault: () => void;
  }) => {
    const { key } = event.nativeEvent;
    if (key === "Escape") setIsOpen(false);
    if (key !== "ArrowDown" && key !== "ArrowUp") return;
    // Stop the arrows from also moving the cursor in the text.
    event.preventDefault();
    if (!isOpen) open();
    else moveTo(activeIndex + (key === "ArrowDown" ? 1 : -1));
  };

  const handleSubmit = () => {
    const active = options[activeIndex];
    if (active) handleSelect(active);
  };

  return (
    <View style={styles.container}>
      <TextInput
        ref={input}
        style={[
          styles.input,
          value && styles.inputWithMarker,
          {
            backgroundColor: palette.textbox,
            color: palette.text,
            borderColor: value ? palette.textOkay : palette.textboxBorder,
          },
        ]}
        value={text}
        onChangeText={handleChangeText}
        onFocus={open}
        // Opens it again when the text box already had the focus.
        onPress={() => !isOpen && open()}
        onBlur={handleBlur}
        onKeyPress={handleKeyPress}
        onSubmitEditing={handleSubmit}
        submitBehavior="submit"
        placeholder="especie"
        placeholderTextColor={palette.placeholderText}
        accessibilityLabel="especie"
        role="combobox"
        aria-expanded={isOpen}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
      />
      {value && (
        <View style={styles.chosenMarker} pointerEvents="none">
          <Image source={value.image} style={styles.marker} />
        </View>
      )}
      {!isOpen && !value && text !== "" && (
        <Text style={[styles.hint, { color: palette.text }]}>
          Elige una especie de la lista.
        </Text>
      )}
      {isOpen && (
        <View
          ref={dropdown}
          tabIndex={-1}
          style={[
            styles.dropdown,
            {
              // Solid in both themes, so the form does not show through.
              backgroundColor: palette.textbox,
              borderColor: palette.textboxBorder,
            },
          ]}
        >
          <ScrollView
            ref={list}
            style={styles.list}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
          >
            {options.map((species, index) => (
              <Pressable
                key={species.scientificName}
                role="option"
                aria-selected={species === value}
                tabIndex={-1}
                onPress={() => handleSelect(species)}
                onHoverIn={() => setActiveIndex(index)}
                style={({ pressed }) => [
                  styles.option,
                  (pressed || index === activeIndex) && {
                    backgroundColor:
                      colorScheme === "dark"
                        ? palette.button
                        : palette.background,
                  },
                ]}
              >
                <Image source={species.image} style={styles.marker} />
                <View style={styles.names}>
                  <Text
                    style={[styles.name, { color: palette.text }]}
                    numberOfLines={1}
                  >
                    {species.name}
                  </Text>
                  <Text
                    style={[styles.scientificName, { color: palette.text }]}
                    numberOfLines={1}
                  >
                    {species.scientificName}
                  </Text>
                </View>
              </Pressable>
            ))}
            {options.length === 0 && (
              <Text style={[styles.empty, { color: palette.text }]}>
                Ninguna especie coincide.
              </Text>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "90%",
    margin: 5,
    // Keeps the dropdown above the rest of the form.
    zIndex: 1,
  },
  input: {
    height: 40,
    fontStyle: "italic",
    borderRadius: 5,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  inputWithMarker: {
    paddingLeft: 48,
  },
  chosenMarker: {
    position: "absolute",
    top: 2,
    left: 6,
  },
  marker: {
    width: 36,
    height: 36,
    resizeMode: "contain",
  },
  hint: {
    fontSize: 12,
    marginTop: 4,
    opacity: 0.8,
  },
  dropdown: {
    position: "absolute",
    top: 44,
    left: 0,
    right: 0,
    borderRadius: 5,
    borderWidth: 1,
    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.2)",
    overflow: "hidden",
  },
  list: {
    maxHeight: LIST_HEIGHT,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: ROW_HEIGHT,
    paddingHorizontal: 8,
  },
  names: {
    flex: 1,
  },
  name: {
    fontFamily: "Inter",
    fontSize: 15,
  },
  scientificName: {
    fontSize: 12,
    fontStyle: "italic",
    opacity: 0.8,
  },
  empty: {
    padding: 15,
  },
});
