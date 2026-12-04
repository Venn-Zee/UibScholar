import { Alert, Platform } from "react-native";

/**
 * Tampilkan alert lintas platform.
 * Di react-native-web, `Alert.alert` tidak melakukan apa pun (no-op),
 * sehingga di web memakai `window.alert` agar pesan & callback tetap berjalan.
 */
export function showAlert(
  title: string,
  message: string,
  options?: { okLabel?: string; onOk?: () => void },
) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.alert(title ? `${title}\n\n${message}` : message);
    }
    options?.onOk?.();
    return;
  }

  Alert.alert(
    title,
    message,
    options?.onOk ? [{ text: options.okLabel ?? "OK", onPress: options.onOk }] : undefined,
  );
}
