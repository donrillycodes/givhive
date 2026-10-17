import AsyncStorage from "@react-native-async-storage/async-storage";
import type { FirebaseApp } from "firebase/app";
import { getAuth, initializeAuth, setPersistence } from "firebase/auth";
// Firebase exports this in its React Native entry, but its shared declarations omit it.
// @ts-expect-error React Native runtime export; resolved by Metro.
import { getReactNativePersistence } from "firebase/auth";

export function getFirebaseAuth(app: FirebaseApp) {
  const persistence = getReactNativePersistence(AsyncStorage);
  try {
    const auth = initializeAuth(app, { persistence });
    return { auth, ready: auth.authStateReady() };
  } catch (error) {
    // Fast Refresh can re-evaluate this module after Auth is already initialized.
    if (error && typeof error === "object" && "code" in error && error.code === "auth/already-initialized") {
      const auth = getAuth(app);
      // Reusing the instance alone keeps its old in-memory persistence after
      // Fast Refresh. Migrate the existing session into device storage too.
      return { auth, ready: setPersistence(auth, persistence) };
    }
    throw error;
  }
}
