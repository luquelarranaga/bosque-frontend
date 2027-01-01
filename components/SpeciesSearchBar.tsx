import { Colors } from "@/constants/theme";
import { suggestSpecies } from "@/utils/searchSpecies";
import React, { useRef, useState } from "react";
import {
  BlurEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

interface SpeciesSearchBarProps {
  value: string;
  onChange: (text: string) => void;
  /** The species to suggest from. Repeated ones are shown once. */
  species: string[];
}

/** A search bar with a dropdown of the saved species that match. */
export function SpeciesSearchBar({
  value,
  onChange,
  species,
}: SpeciesSearchBarProps) {
  const input = useRef<TextInput>(null);
  const dropdown = useRef<View>(null);
  const [isOpen, setIsOpen] = useState(false);

  const suggestions = isOpen ? suggestSpecies(species, value) : [];

  const handleBlur = (event: BlurEvent) => {
    // In browsers, pressing a suggestion takes the focus before the press
    // counts, so the dropdown has to stay until then.
    const { relatedTarget } = event.nativeEvent as unknown as {
      relatedTarget?: Node | null;
    };
    const list = dropdown.current as unknown as Node | null;
    if (relatedTarget && list?.contains(relatedTarget)) return;
    setIsOpen(false);
  };

  const handleSelect = (name: string) => {
    onChange(name);
    setIsOpen(false);
    input.current?.blur();
  };

  return (
    <View style={styles.container}>
      <TextInput
        ref={input}
        style={styles.searchBar}
        placeholder="Buscar especies..."
        value={value}
        onChangeText={(text) => {
          onChange(text);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={handleBlur}
        onKeyPress={({ nativeEvent }) => {
          if (nativeEvent.key === "Escape") setIsOpen(false);
        }}
        autoCorrect={false}
      />
      {suggestions.length > 0 && (
        <View ref={dropdown} style={styles.dropdown} tabIndex={-1}>
          <ScrollView keyboardShouldPersistTaps="handled">
            {suggestions.map((name) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                onPress={() => handleSelect(name)}
                style={(state) => [
                  styles.suggestion,
                  // Only browsers report hovering.
                  (state.pressed || (state as { hovered?: boolean }).hovered) &&
                    styles.active,
                ]}
              >
                <Text style={styles.suggestionText} numberOfLines={1}>
                  {name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 50,
    marginBottom: 10,
    marginHorizontal: 30,
    // Keeps the dropdown above the plants.
    zIndex: 1,
  },
  searchBar: {
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "white",
  },
  // The bar is white in both themes, so the dropdown is too.
  dropdown: {
    position: "absolute",
    top: 44,
    left: 0,
    right: 0,
    // Half a row shows at the bottom, so it is clear there are more.
    maxHeight: 242,
    borderRadius: 10,
    backgroundColor: "white",
    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.2)",
    overflow: "hidden",
  },
  suggestion: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  active: {
    backgroundColor: Colors.light.background,
  },
  suggestionText: {
    color: Colors.light.text,
    fontFamily: "Inter",
    fontSize: 15,
  },
});
