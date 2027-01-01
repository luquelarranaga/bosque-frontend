import { GradientBackground } from "@/components/GradientBackground";
import { useTheme } from "@/hooks/use-theme";
import { StyleSheet, Text } from "react-native";

// Phone version. Browsers use LandView.web.tsx instead.
export function LandView() {
  const { palette } = useTheme();

  return (
    <GradientBackground style={styles.container}>
      <Text style={[styles.text, { color: palette.text }]}>
        El terreno en 3D solo está disponible en el ordenador.
      </Text>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 16,
    textAlign: "center",
    padding: 30,
  },
});
