import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import type {
  User,
  LoginResponse,
  LoginRequest,
  CreateUserRequest,
} from "shared";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: CreateUserRequest) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

const API_BASE = "http://localhost:3000/api/auth";

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  // Helper function to make authenticated requests
  const authenticatedRequest = async (
    url: string,
    options: RequestInit = {}
  ) => {
    const token = localStorage.getItem("accessToken");
    return fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });
  };

  // Save tokens to localStorage
  const saveTokens = (accessToken: string, refreshToken: string) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
  };

  // Remove tokens from localStorage
  const clearTokens = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  };

  // Login function
  const login = async (credentials: LoginRequest) => {
    setIsLoading(true);
    try {
      // Use real API
      const response = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const error = await response
          .json()
          .catch(() => ({ message: "Login failed" }));
        throw new Error(error.message || "Login failed");
      }

      const data: LoginResponse = await response.json();
      setUser(data.user);
      saveTokens(data.token, data.refreshToken);
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Unable to connect to server. Please try again later.");
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (userData: CreateUserRequest) => {
    setIsLoading(true);
    try {
      // Use real API
      const response = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const error = await response
          .json()
          .catch(() => ({ message: "Registration failed" }));
        throw new Error(error.message || "Registration failed");
      }

      const data: LoginResponse = await response.json();
      setUser(data.user);
      saveTokens(data.token, data.refreshToken);
    } catch (error) {
      console.error("Registration error:", error);
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Unable to connect to server. Please try again later.");
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await authenticatedRequest(`${API_BASE}/logout`, {
        method: "POST",
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      clearTokens();
    }
  };

  // Update profile function
  const updateProfile = async (updates: Partial<User>) => {
    try {
      const response = await authenticatedRequest(`${API_BASE}/profile`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Profile update failed");
      }

      const data = await response.json();
      setUser(data.user);
    } catch (error) {
      throw error;
    }
  };

  // Change password function
  const changePassword = async (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    const response = await authenticatedRequest(`${API_BASE}/change-password`, {
      method: "POST",
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Password change failed");
    }
  };

  // Refresh token function
  const refreshToken = async () => {
    const storedRefreshToken = localStorage.getItem("refreshToken");
    if (!storedRefreshToken) {
      throw new Error("No refresh token available");
    }

    try {
      const response = await fetch(`${API_BASE}/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken: storedRefreshToken }),
      });

      if (!response.ok) {
        throw new Error("Token refresh failed");
      }

      const data = await response.json();
      saveTokens(data.token, data.refreshToken);
    } catch (error) {
      // If refresh fails, logout the user
      logout();
      throw error;
    }
  };

  useEffect(() => {
    // Load user profile on mount
    const loadUserProfile = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        // Use real API
        const response = await authenticatedRequest(`${API_BASE}/profile`);

        if (response.status === 401) {
          // Try to refresh token
          try {
            await refreshToken();
            // Retry getting profile with new token
            const retryResponse = await authenticatedRequest(
              `${API_BASE}/profile`
            );
            if (retryResponse.ok) {
              const userData = await retryResponse.json();
              setUser(userData);
            } else {
              clearTokens();
            }
          } catch {
            clearTokens();
          }
        } else if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          clearTokens();
        }
      } catch (error) {
        console.error("Failed to load user profile:", error);
        clearTokens();
      } finally {
        setIsLoading(false);
      }
    };

    loadUserProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
