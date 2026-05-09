import { useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { apiGet, initializeTokenStore, refreshAccessToken } from "@/lib/api";

/**
 * Component to hydrate auth store on app load
 * Restores tokens from storage and fetches current user from backend
 */
export function AuthHydrator({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const hydrate = async () => {
      console.log("[AuthHydrator] Starting hydration...");
      
      // First, make sure token store is initialized from cookies
      initializeTokenStore();
      
      // Then hydrate tokens from storage
      useAuthStore.getState().hydrateFromStorage();
      
      // Check if we have a refresh token (from cookies)
      // If we do, get a fresh access token
      let accessToken = useAuthStore.getState().accessToken;
      console.log("[AuthHydrator] After initial hydration - accessToken:", !!accessToken);
      
      if (!accessToken) {
        console.log("[AuthHydrator] No access token, trying to refresh using refresh token from cookie...");
        const refreshed = await refreshAccessToken();
        console.log("[AuthHydrator] Token refresh result:", refreshed);
        if (refreshed) {
          accessToken = useAuthStore.getState().accessToken;
          console.log("[AuthHydrator] Access token obtained from refresh");
        }
      }
      
      // Now try to fetch user from backend if we have an access token
      if (accessToken) {
        console.log("[AuthHydrator] Fetching current user from backend");
        try {
          const result = await apiGet("/auth/me");
          if (result.success && result.data) {
            console.log("[AuthHydrator] User fetched successfully:", result.data.id);
            useAuthStore.getState().setUser(result.data);
          } else {
            console.warn("[AuthHydrator] Failed to fetch user:", result.error);
            // Token might be invalid, clear it
            useAuthStore.getState().clearAuth();
          }
        } catch (error) {
          console.error("[AuthHydrator] Error fetching user:", error);
          // On error, still mark as hydrated but without user
        }
      } else {
        console.log("[AuthHydrator] No access token available, user not logged in");
      }
      
      // Mark hydration as complete
      useAuthStore.getState().setHydrated(true);
    };

    hydrate();
  }, []);

  // Also watch for when user gets set programmatically (e.g., after OTP verification)
  // and ensure they stay logged in
  useEffect(() => {
    const user = useAuthStore.getState().user;
    const token = useAuthStore.getState().accessToken;
    console.log("[AuthHydrator] User/token check - user:", !!user, "token:", !!token);
  }, []);

  return <>{children}</>;
}

/**
 * Loading overlay while auth is hydrating
 */
export function AuthLoadingGate({ children }: { children: React.ReactNode }) {
   const isHydrated = useAuthStore((s) => s.isHydrated);

   // Show loading screen while hydrating
   if (!isHydrated) {
     return (
       <div className="min-h-screen flex items-center justify-center bg-background">
         <div className="flex flex-col items-center gap-4">
           <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
           <p className="text-sm text-muted-foreground">Loading...</p>
         </div>
       </div>
     );
   }

   return <>{children}</>;
 }
