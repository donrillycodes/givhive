import { useEffect } from "react";
import { auth, onAuthChange, logOut, getToken } from "../lib/firebase";
import { authApi } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import type { User } from "../types";

export function useAuth() {
  const {
    user,
    isLoading,
    isAuthenticated,
    setUser,
    setToken,
    setLoading,
    signOut: clearAuth,
  } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (__DEV__) console.info(`[auth] ${firebaseUser ? "Saved Firebase session found" : "No Firebase session found"}`);
      if (firebaseUser) {
        try {
          const token = await getToken();
          if (auth.currentUser?.uid !== firebaseUser.uid) return;
          setToken(token);

          const response = await authApi.getMe();
          // Ignore responses from a session that signed out while this request
          // was in flight, including account deletion cleanup.
          if (auth.currentUser?.uid !== firebaseUser.uid) return;
          const dbUser: User = response.data.data.user;
          setUser(dbUser);
        } catch (error) {
          if (auth.currentUser?.uid !== firebaseUser.uid) return;
          if (__DEV__) {
            // Do not log the error object: Axios errors can contain auth headers.
            const failure = error as { code?: string; response?: { status?: number } };
            console.warn("[auth] Session profile check failed", {
              code: failure.code,
              status: failure.response?.status,
            });
          }
          setUser(null);
          setToken(null);
        }
      } else {
        setUser(null);
        setToken(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await logOut();
      clearAuth();
    } catch (error) {}
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    signOut: handleSignOut,
    isNGO: user?.role === "NGO",
    isAdmin: user?.role === "ADMIN" || user?.role === "SUPER_ADMIN",
  };
}
