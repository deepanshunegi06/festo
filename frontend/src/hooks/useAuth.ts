import { useCallback } from "react";
import { apiPost, apiPut, setAccessToken, setRefreshToken } from "@/lib/api";
import { useAuthStore, User } from "@/lib/store";

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  verifyOTP: (email: string, code: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: (
    googleId: string,
    email: string,
    name: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  completeOnboarding: () => Promise<boolean>;
  resendOTP: (email: string) => Promise<boolean>;
}

/**
 * Hook for authentication operations
 * Uses Zustand store for persistent global state
 */
export function useAuth(): AuthContextType {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);
  const setError = useAuthStore((s) => s.setError);
  const setAccessTokenStore = useAuthStore((s) => s.setAccessToken);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const isAuthenticated = !!user && !!accessToken;

   // Signup
   const signup = useCallback(
     async (email: string, password: string, name: string): Promise<boolean> => {
       console.log("[useAuth] Starting signup for:", email);
       setLoading(true);
       setError(null);

       const response = await apiPost("/auth/signup", {
         email,
         password,
         confirmPassword: password,
         name,
       });

       setLoading(false);

       if (!response.success) {
         console.error("[useAuth] Signup failed:", response.error);
         setError(response.error || "Signup failed");
         return false;
       }

       console.log("[useAuth] Signup successful");
       return true;
     },
     [setLoading, setError]
   );

   // Verify OTP
   const verifyOTP = useCallback(
     async (email: string, code: string): Promise<boolean> => {
       console.log("[useAuth] Starting OTP verification for:", email);
       setLoading(true);
       setError(null);

       const response = await apiPost("/auth/verify-otp", { email, code });

       setLoading(false);

       if (!response.success) {
         console.error("[useAuth] OTP verification failed:", response.error);
         setError(response.error || "OTP verification failed");
         return false;
       }

       // Set tokens and user
       const { user: userData, accessToken, refreshToken } = response.data || {};
       console.log("[useAuth] OTP verified, received user:", userData?.id, "token:", !!accessToken);
       if (userData && accessToken) {
         setAccessToken(accessToken);
         setAccessTokenStore(accessToken);
         if (refreshToken) {
           setRefreshToken(refreshToken);
         }
         setUser(userData);
         return true;
       }

       return false;
     },
     [setLoading, setError, setUser, setAccessTokenStore]
   );

  // Login
  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setLoading(true);
      setError(null);

      const response = await apiPost("/auth/login", { email, password });

      setLoading(false);

      if (!response.success) {
        setError(response.error || "Login failed");
        return false;
      }

      // Set tokens and user
      const { user: userData, accessToken, refreshToken } = response.data || {};
      if (userData && accessToken) {
        setAccessToken(accessToken);
        setAccessTokenStore(accessToken);
        if (refreshToken) {
          setRefreshToken(refreshToken);
        }
        setUser(userData);
        return true;
      }

      return false;
    },
    [setLoading, setError, setUser, setAccessTokenStore]
  );

  // Login with Google
  const loginWithGoogle = useCallback(
    async (googleId: string, email: string, name: string): Promise<boolean> => {
      setLoading(true);
      setError(null);

      const response = await apiPost("/auth/google", {
        googleId,
        email,
        name,
      });

      setLoading(false);

      if (!response.success) {
        setError(response.error || "Google login failed");
        return false;
      }

      // Set tokens and user
      const { user: userData, accessToken, refreshToken } = response.data || {};
      if (userData && accessToken) {
        setAccessToken(accessToken);
        setAccessTokenStore(accessToken);
        if (refreshToken) {
          setRefreshToken(refreshToken);
        }
        setUser(userData);
        return true;
      }

      return false;
    },
    [setLoading, setError, setUser, setAccessTokenStore]
  );

  // Logout
  const logout = useCallback(async () => {
    setLoading(true);
    await apiPost("/auth/logout");
    clearAuth();
    setLoading(false);
  }, [setLoading, clearAuth]);

  // Update profile
  const updateProfile = useCallback(
    async (data: Partial<User>): Promise<boolean> => {
      setLoading(true);
      setError(null);

      const response = await apiPut("/users/profile", data);

      setLoading(false);

      if (!response.success) {
        setError(response.error || "Profile update failed");
        return false;
      }

      // Update user state
      if (response.data) {
        setUser(response.data);
      }

      return true;
    },
    [setLoading, setError, setUser]
  );

  // Complete interests (after onboarding)
  const completeInterests = useCallback(
    async (interests: string[]): Promise<boolean> => {
      setLoading(true);
      setError(null);

      const response = await apiPost("/users/interests", { interests });

      setLoading(false);

      if (!response.success) {
        setError(response.error || "Failed to save interests");
        return false;
      }

      // Update user state
      if (response.data) {
        setUser(response.data);
      }

      return true;
    },
    [setLoading, setError, setUser]
  );

  // Complete onboarding
  const completeOnboarding = useCallback(
    async (): Promise<boolean> => {
      setLoading(true);
      setError(null);

      const response = await apiPost("/users/complete-onboarding");

      setLoading(false);

      if (!response.success) {
        setError(response.error || "Onboarding completion failed");
        return false;
      }

      // Update user state
      if (response.data) {
        setUser(response.data);
      }

      return true;
    },
    [setLoading, setError, setUser]
  );

  // Resend OTP
  const resendOTP = useCallback(async (email: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    const response = await apiPost("/auth/resend-otp", { email });

    setLoading(false);

    if (!response.success) {
      setError(response.error || "Failed to resend OTP");
      return false;
    }

    return true;
  }, [setLoading, setError]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    signup,
    verifyOTP,
    login,
    loginWithGoogle,
    logout,
    updateProfile,
    completeOnboarding,
    resendOTP,
  };
}
