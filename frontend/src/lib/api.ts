/**
 * API Client for Festo Backend
 * Handles:
 * - Base URL management
 * - Token storage and retrieval
 * - Automatic token refresh on 401
 * - Request/response formatting
 * - Error handling
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Token storage (in memory + cookies)
interface TokenStore {
  accessToken: string | null;
  refreshToken: string | null;
}

const tokenStore: TokenStore = {
  accessToken: null,
  refreshToken: null,
};

/**
 * Initialize token store from cookies (for SSR/hydration)
 */
export function initializeTokenStore() {
  // Try to get refresh token from cookie if available
  const refreshToken = getCookie("refreshToken");
  if (refreshToken) {
    tokenStore.refreshToken = refreshToken;
  }
}

/**
 * Get cookie value by name
 */
function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
  return null;
}

/**
 * Set access token in memory
 */
export function setAccessToken(token: string | null) {
  tokenStore.accessToken = token;
}

/**
 * Get current access token
 */
export function getAccessToken(): string | null {
  return tokenStore.accessToken;
}

/**
 * Set refresh token (stored in both memory and cookie)
 */
export function setRefreshToken(token: string | null) {
  tokenStore.refreshToken = token;
}

/**
 * Get current refresh token from either memory or cookies
 * Always checks cookies first to support hydration after page reload
 */
export function getRefreshToken(): string | null {
  // NOTE: Cannot read httpOnly cookies from JavaScript!
  // The refresh token is stored as an httpOnly cookie by the backend.
  // The browser automatically includes it when credentials: "include" is set.
  // We return a sentinel value to indicate "we have a refresh token in the cookie"
  // but we don't try to read it (impossible due to httpOnly).
  // This function is kept for compatibility, but always returns the in-memory token.
  return tokenStore.refreshToken;
}

/**
 * Clear all tokens
 */
export function clearTokens() {
  tokenStore.accessToken = null;
  tokenStore.refreshToken = null;
  // Cookie is cleared by backend on logout
}

/**
 * Refresh access token using refresh token from httpOnly cookie
 * Can be called from hydration to get a fresh token after page reload
 * The refresh token is sent automatically by the browser via cookies
 */
export async function refreshAccessToken(): Promise<boolean> {
  try {
    // Just send POST to /auth/refresh with credentials: "include"
    // The browser will automatically include the httpOnly refresh token cookie
    // No need to include it in the request body
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // Important: includes httpOnly cookies
      body: JSON.stringify({}), // Empty body - token is in cookie
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        clearTokens();
        // Don't redirect here - let caller handle it
      }
      return false;
    }

    const data = await response.json();
    if (data.data?.accessToken) {
      setAccessToken(data.data.accessToken);
      return true;
    }

    clearTokens();
    return false;
  } catch (error) {
    console.error("Token refresh failed:", error);
    clearTokens();
    return false;
  }
}

/**
 * Main API request function
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<{ success: boolean; data?: T; error?: string; message?: string }> {
  const { skipAuth = false, ...fetchOptions } = options;

  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...fetchOptions.headers,
  };

  // Add authorization header if token exists and not skipped
  if (!skipAuth) {
    const accessToken = getAccessToken();
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }
  }

  let response = await fetch(url, {
    ...fetchOptions,
    headers,
    credentials: "include", // Important: include cookies for refresh token
  });

  // Handle 401 (token expired) - try to refresh
  if (response.status === 401 && !skipAuth) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      // Retry request with new token
      const newAccessToken = getAccessToken();
      headers["Authorization"] = `Bearer ${newAccessToken}`;
      response = await fetch(url, {
        ...fetchOptions,
        headers,
        credentials: "include",
      });
    } else {
      return {
        success: false,
        error: "Authentication required. Please log in again.",
      };
    }
  }

  // Parse response
  let data: any;
  try {
    data = await response.json();
  } catch {
    return {
      success: false,
      error: `HTTP ${response.status}: ${response.statusText}`,
    };
  }

  // Handle HTTP errors
  if (!response.ok) {
    return {
      success: false,
      error: data.error || data.message || `HTTP ${response.status}`,
      message: data.message,
    };
  }

  return data;
}

/**
 * Convenience method for GET requests
 */
export async function apiGet<T = any>(
  endpoint: string,
  options?: RequestInit
) {
  return apiRequest<T>(endpoint, { ...options, method: "GET" });
}

/**
 * Convenience method for POST requests
 */
export async function apiPost<T = any>(
  endpoint: string,
  body?: any,
  options?: RequestInit
) {
  return apiRequest<T>(endpoint, {
    ...options,
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });
}

/**
 * Convenience method for PUT requests
 */
export async function apiPut<T = any>(
  endpoint: string,
  body?: any,
  options?: RequestInit
) {
  return apiRequest<T>(endpoint, {
    ...options,
    method: "PUT",
    body: body ? JSON.stringify(body) : undefined,
  });
}

/**
 * Convenience method for DELETE requests
 */
export async function apiDelete<T = any>(
  endpoint: string,
  options?: RequestInit
) {
  return apiRequest<T>(endpoint, { ...options, method: "DELETE" });
}

/**
 * Upload file (multipart form data)
 */
export async function apiUpload<T = any>(
  endpoint: string,
  formData: FormData,
  options?: RequestInit
): Promise<{ success: boolean; data?: T; error?: string }> {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;
  const headers: HeadersInit = {
    ...options?.headers,
  };

  // Add authorization header
  const accessToken = getAccessToken();
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  // Don't set Content-Type for multipart - browser will set it
  delete (headers as any)["Content-Type"];

  let response = await fetch(url, {
    ...options,
    method: "POST",
    headers,
    credentials: "include",
    body: formData,
  });

  // Handle 401 - try to refresh
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const newAccessToken = getAccessToken();
      headers["Authorization"] = `Bearer ${newAccessToken}`;
      response = await fetch(url, {
        ...options,
        method: "POST",
        headers,
        credentials: "include",
        body: formData,
      });
    } else {
      return {
        success: false,
        error: "Authentication required. Please log in again.",
      };
    }
  }

  // Parse response
  let data: any;
  try {
    data = await response.json();
  } catch {
    return {
      success: false,
      error: `HTTP ${response.status}: ${response.statusText}`,
    };
  }

  if (!response.ok) {
    return {
      success: false,
      error: data.error || data.message || `HTTP ${response.status}`,
    };
  }

  return data;
}

// Initialize on module load
if (typeof window !== "undefined") {
  initializeTokenStore();
}
