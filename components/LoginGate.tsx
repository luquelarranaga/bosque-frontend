import { Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { logIn, restoreLogin, setOnLoggedOut } from "@/utils/api";
import { isAxiosError } from "axios";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { GradientBackground } from "./GradientBackground";

type LoginStatus = "checking" | "loggedOut" | "loggedIn";

/** Shows the password screen until the user has logged in. */
export function LoginGate({ children }: { children: React.ReactNode }) {
  const { palette } = useTheme();

  const [status, setStatus] = useState<LoginStatus>("checking");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setOnLoggedOut(() => setStatus("loggedOut"));
    restoreLogin()
      .then((hasPassword) => setStatus(hasPassword ? "loggedIn" : "loggedOut"))
      .catch(() => setStatus("loggedOut"));
  }, []);

  const handleLogIn = async () => {
    if (!password || isSubmitting) return;

    setIsSubmitting(true);
    setError("");
    try {
      await logIn(password);
      setPassword("");
      setStatus("loggedIn");
    } catch (err) {
      setError(
        isAxiosError(err) && err.response?.status === 401
          ? "Contraseña incorrecta."
          : "No se pudo conectar. Inténtalo de nuevo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loggedIn") return <>{children}</>;

  return (
    <GradientBackground style={styles.container}>
      {status === "checking" ? (
        <ActivityIndicator size="large" color={palette.tint} />
      ) : (
        <View style={[styles.form, { backgroundColor: palette.modal }]}>
          <Text style={[Typography.labelHeading, { color: palette.text }]}>
            Bosque
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: palette.textbox,
                borderColor: palette.textboxBorder,
                color: palette.text,
              },
            ]}
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={handleLogIn}
            placeholder="contraseña"
            placeholderTextColor={palette.placeholderText}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          {error !== "" && <Text style={{ color: palette.text }}>{error}</Text>}
          {isSubmitting ? (
            <ActivityIndicator size="large" color={palette.tint} />
          ) : (
            <Pressable onPress={handleLogIn}>
              <Text
                style={[
                  styles.buttonText,
                  { backgroundColor: palette.button, color: palette.text },
                ]}
              >
                entrar
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  form: {
    alignItems: "center",
    width: "85%",
    maxWidth: 400,
    borderRadius: 5,
    padding: 20,
    gap: 15,
  },
  input: {
    height: 40,
    width: "100%",
    borderRadius: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  buttonText: {
    fontSize: 15,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
});
