import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { apiPost } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

export interface UseGoogleAuthResult {
  handleGoogleAuth: () => void;
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
}

/**
 * Custom hook to handle Google OAuth flow
 * Initializes Google Sign-In once and provides callback
 */
export function useGoogleAuth(): UseGoogleAuthResult {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const isInitialized = useRef(false);
  const isProcessing = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize Google Sign-In once on mount
  useEffect(() => {
    if (isInitialized.current) return;
    if (!window.google?.accounts?.id) return;

    try {
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: async (response: any) => {
          if (isProcessing.current) return;
          isProcessing.current = true;
          setIsLoading(true);
          setError(null);

           try {
             const result = await apiPost("/auth/google", {
               credential: response.credential,
             });

             if (result.success && result.data) {
               const { user, accessToken } = result.data;
               setUser(user);
               setAccessToken(accessToken);

               console.log("[useGoogleAuth] Google auth successful, redirecting to home");
               navigate({ to: "/" });
             } else {
               setError(result.error || "Google authentication failed");
             }
          } catch (err: any) {
            console.error("Google auth error:", err);
            setError(err.message || "Google authentication failed");
          } finally {
            setIsLoading(false);
            isProcessing.current = false;
          }
        },
      });

      isInitialized.current = true;
    } catch (err) {
      console.error("Google Sign-In initialization failed:", err);
      setError("Google Sign-In failed to load");
    }
  }, [setUser, setAccessToken, navigate]);

  const handleGoogleAuth = useCallback(() => {
    if (isLoading || isProcessing.current) return;

    if (!window.google?.accounts?.id) {
      setError("Google Sign-In is not ready. Please try again.");
      return;
    }

    try {
      window.google.accounts.id.prompt();
    } catch (err) {
      console.error("Google prompt error:", err);
      setError("Failed to open Google Sign-In");
    }
  }, [isLoading]);

  return {
    handleGoogleAuth,
    isLoading,
    error,
    setError,
  };
}
