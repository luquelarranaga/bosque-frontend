import { Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useNavigation } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GradientBackground } from "./GradientBackground";
import { IconSymbol } from "./ui/icon-symbol";

export default function ErrorView() {
  const { palette } = useTheme();
  const navigation = useNavigation();

  return (
    <SafeAreaProvider>
      <GradientBackground>
        <View style={[styles.container]}>
          <Pressable onPress={() => navigation.goBack()}>
            <IconSymbol
              size={28}
              name="arrowshape.turn.up.backward.fill"
              color={palette.tint}
            ></IconSymbol>
          </Pressable>
          <View>
            <Text
              style={[
                Typography.labelHeading,
                {
                  color: palette.text,
                  textAlign: "center",
                },
              ]}
            >
              ¡Ups, algo salió mal!
            </Text>
          </View>
          <Image
            source={require("@/assets/images/trunk.png")}
            style={styles.image}
          />
        </View>
      </GradientBackground>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignContent: "center",
    alignItems: "center",
    flex: 1,
  },
  image: {
    width: "70%",
    resizeMode: "contain",
    alignSelf: "center",
    justifyContent: "center",
    alignContent: "center",
  },
});
