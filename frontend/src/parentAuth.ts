import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";

/** Asks for the phone's own unlock (fingerprint, PIN, pattern). Returns true when the parent passed. */
export async function parentUnlock(): Promise<boolean> {
  if (Platform.OS === "web") return true;
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level === LocalAuthentication.SecurityLevel.NONE) return true; // phone has no lock to check against
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage: "Sblocca PandaPausa",
      cancelLabel: "Annulla",
      disableDeviceFallback: false,
    });
    return res.success;
  } catch {
    return false;
  }
}
