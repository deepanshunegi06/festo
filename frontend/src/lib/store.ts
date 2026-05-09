import { create } from "zustand";
import { getAccessToken, getRefreshToken, setAccessToken, setRefreshToken, clearTokens } from "./api";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  avatarUrl?: string;
  cloudinaryPublicId?: string;
  googleAvatarUrl?: string;
  city?: string;
  college?: string;
  branch?: string;
  graduationYear?: number;
  phone?: string;
  interests?: string[];
  bio?: string;
  emailVerified: boolean;
  googleId?: string;
  interestsCompleted: boolean;
  avatarCompleted: boolean;
  bioCompleted: boolean;
  collegeCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isHydrated: boolean;
  error: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setHydrated: (hydrated: boolean) => void;
  clearAuth: () => void;
  hydrateFromStorage: () => void;
}

/**
 * Global auth store using Zustand
 * Persists user state across navigation
 */
export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  accessToken: null,
  isLoading: false,
  isHydrated: false,
  error: null,

  setUser: (user) => set({ user }),

  setAccessToken: (token) => {
    set({ accessToken: token });
    if (token) {
      setAccessToken(token);
    }
  },

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  setHydrated: (hydrated) => set({ isHydrated: hydrated }),

  clearAuth: () => {
    set({ user: null, accessToken: null, error: null });
    clearTokens();
  },

  hydrateFromStorage: () => {
    // Try to restore access token from memory (set during login)
    const token = getAccessToken();
    const refreshToken = getRefreshToken();

    console.log("[Store] hydrateFromStorage - token exists:", !!token, "refreshToken exists:", !!refreshToken);

    // Always mark as hydrated after checking storage
    set({ isHydrated: true });

    if (token) {
      set({ accessToken: token });
      console.log("[Store] Access token restored from storage");
    }
  },
}));
