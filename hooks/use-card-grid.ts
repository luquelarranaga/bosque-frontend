import { Platform, useWindowDimensions } from "react-native";

/** Each card takes up 190 including its margins. */
const CELL = 190;
/** The margins on both sides of a card. */
const MARGINS = 20;

/** How many cards fit side by side, for a `FlatList`. */
export function useCardGrid() {
  const { width } = useWindowDimensions();
  const numColumns = Math.max(2, Math.min(6, Math.floor(width / CELL)));

  return {
    numColumns,
    /** The width of a card without its margins, a bit less on small phones. */
    cardWidth: Math.min(CELL, width / numColumns) - MARGINS,
    /** For what goes above the grid, as wide as the cards together. */
    headerStyle: {
      alignSelf: "center",
      width: Math.min(numColumns * CELL, width) - MARGINS,
      // Phones already leave room for the status bar.
      marginTop: Platform.OS === "web" ? 70 : 40,
      // Keeps the search suggestions above the plants.
      zIndex: 1,
    } as const,
    contentStyle: {
      // Centres the grid, but not the last row when it is not full.
      alignSelf: "center",
      width: numColumns * CELL,
      maxWidth: "100%",
      // Leaves room for the glow of the first row.
      paddingTop: 10,
      // Lets the last row scroll up past the tab bar, which floats over the
      // list, and out of the dark at the bottom.
      paddingBottom: 220,
    } as const,
  };
}
