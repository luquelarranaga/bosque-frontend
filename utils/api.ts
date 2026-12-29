import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const PASSWORD_KEY = "bosque-password";

/** Use this for every request to the Bosque backend (not for Cloudinary). */
export const api = axios.create({
  baseURL:
    process.env.EXPO_PUBLIC_API_URL ??
    "https://bosque-comestible-backend.onrender.com/api",
});

let password: string | null = null;
let onLoggedOut: () => void = () => {};

api.interceptors.request.use((config) => {
  if (password && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", `Bearer ${password}`);
  }
  return config;
});

api.interceptors.response.use(undefined, async (error) => {
  // The saved password no longer works, so ask for it again.
  if (password && error?.response?.status === 401) await logOut();
  throw error;
});

export function setOnLoggedOut(callback: () => void) {
  onLoggedOut = callback;
}

export async function restoreLogin(): Promise<boolean> {
  password = await AsyncStorage.getItem(PASSWORD_KEY);
  return password !== null;
}

/** Throws if the password is wrong or the backend can't be reached. */
export async function logIn(newPassword: string) {
  await api.get("/login", {
    headers: { Authorization: `Bearer ${newPassword}` },
  });
  password = newPassword;
  await AsyncStorage.setItem(PASSWORD_KEY, newPassword);
}

export async function logOut() {
  password = null;
  onLoggedOut();
  await AsyncStorage.removeItem(PASSWORD_KEY);
}
