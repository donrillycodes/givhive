import type { FirebaseApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Keep Firebase's browser persistence when running the Expo web app.
// Metro selects firebaseAuth.native.ts on iOS and Android.
export function getFirebaseAuth(app: FirebaseApp) {
  const auth = getAuth(app);
  return { auth, ready: auth.authStateReady() };
}
