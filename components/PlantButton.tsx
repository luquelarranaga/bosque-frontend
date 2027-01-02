import { useTheme } from "@/hooks/use-theme";
import { Href, router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  GestureResponderEvent,
  Platform,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

/** How long the bounce takes, in milliseconds. The page opens after it. */
const BOUNCE_TIME = 300;

interface PlantButtonProps {
  /** The page it opens. */
  href: Href & string;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  /** The plant: lifts when hovered and bounces when pressed. */
  children: React.ReactNode;
  /** Stays in place below the plant. */
  caption?: React.ReactNode;
}

/** A plant that opens a page. */
export function PlantButton({
  href,
  accessibilityLabel,
  style,
  children,
  caption,
}: PlantButtonProps) {
  const { colorScheme } = useTheme();
  const isStill = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const opening = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** From 0 to 1 is down, and below 0 is up. */
  const drop = useSharedValue(0);

  useEffect(
    () => () => {
      if (opening.current) clearTimeout(opening.current);
    },
    [],
  );

  const bounce = useAnimatedStyle(() => ({
    transform: [
      { translateY: drop.value * 10 },
      { scale: 1 - drop.value * 0.08 },
    ],
  }));

  const handlePress = (event: GestureResponderEvent) => {
    if (Platform.OS === "web") {
      const { metaKey, ctrlKey, shiftKey } =
        event.nativeEvent as unknown as MouseEvent;
      // Let the browser open it in a new tab or window.
      if (metaKey || ctrlKey || shiftKey) return;
      event.preventDefault();
    }
    if (opening.current) return;

    const easing = Easing.inOut(Easing.quad);
    drop.value = withSequence(
      withTiming(1, { duration: BOUNCE_TIME * 0.35, easing }),
      withTiming(-0.4, { duration: BOUNCE_TIME * 0.4, easing }),
      withTiming(0, { duration: BOUNCE_TIME * 0.25, easing }),
    );
    opening.current = setTimeout(
      () => {
        opening.current = null;
        // The page hides before the mouse leaves, so it would stay lifted.
        setIsHovered(false);
        router.push(href);
      },
      isStill ? 0 : BOUNCE_TIME,
    );
  };

  return (
    <Pressable
      role="link"
      accessibilityLabel={accessibilityLabel}
      onPress={handlePress}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      style={style}
      {...(Platform.OS === "web" && { href })}
    >
      <View
        style={
          Platform.OS === "web" && [
            hoverStyles.resting,
            isStill && hoverStyles.still,
            isHovered && hoverStyles.lifted,
            isHovered && hoverStyles[colorScheme],
          ]
        }
      >
        <Animated.View style={bounce}>{children}</Animated.View>
      </View>
      {caption}
    </Pressable>
  );
}

// Only for browsers, as phones have nothing to hover with. The glow follows the
// outline of the plant instead of its box. The types only know phone styles.
const hoverStyles = {
  resting: {
    transitionProperty: "transform, filter",
    transitionDuration: "200ms",
    transitionTimingFunction: "ease-out",
  } as ViewStyle,
  still: { transitionDuration: "0ms" } as ViewStyle,
  lifted: { transform: [{ translateY: -8 }] } as ViewStyle,
  light: {
    filter: "drop-shadow(0 0 3px #fffbe0) drop-shadow(0 0 8px #fff3a6)",
  } as ViewStyle,
  dark: {
    filter: "drop-shadow(0 0 2px #f4ffd670) drop-shadow(0 0 8px #e4ffae80)",
  } as ViewStyle,
};
