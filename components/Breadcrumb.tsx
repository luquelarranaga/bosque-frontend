import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/hooks/use-theme";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface BreadcrumbProps {
  /** The species being looked at. Without it, all of them are. */
  species?: string;
  /** Whether this is the page with all the species. */
  isRoot?: boolean;
}

/** Where you are in the plants tab: "especies > olivo". */
export function Breadcrumb({ species, isRoot = false }: BreadcrumbProps) {
  const { palette } = useTheme();
  const textStyle = [styles.text, { color: palette.text }];

  return (
    <View style={styles.container} role="navigation">
      {isRoot ? (
        <Text style={textStyle}>especies</Text>
      ) : (
        <Pressable
          role="link"
          hitSlop={12}
          onPress={() => router.dismissTo("/plantas")}
        >
          {(state) => (
            <Text
              style={[
                textStyle,
                styles.link,
                // Only browsers report hovering.
                (state.pressed || (state as { hovered?: boolean }).hovered) &&
                  styles.active,
              ]}
            >
              especies
            </Text>
          )}
        </Pressable>
      )}
      {species && (
        <>
          <IconSymbol
            size={20}
            name="chevron.right"
            color={palette.text}
            style={styles.separator}
          />
          <Text style={[textStyle, styles.current]}>{species}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 6,
  },
  text: {
    fontFamily: "Ovo",
    fontSize: 26,
    lineHeight: 34,
  },
  link: {
    opacity: 0.7,
  },
  active: {
    opacity: 1,
    textDecorationLine: "underline",
  },
  separator: {
    // In the middle of the first line.
    marginTop: 7,
  },
  // Long names go on to a second line.
  current: {
    flexShrink: 1,
  },
});
