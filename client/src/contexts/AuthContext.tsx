import React, { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "@/lib/api";

export type UserRole = "user" | "admin";

export interface User {
  email: string;
  name: string;
  role: UserRole;
  status?: "approved" | "pending";
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load user on mount
  useEffect(() => {
    const loadUser = async () => {
      const token = apiClient.getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiClient.fetch<{ me: User }>("/api/me");
        setUser(response.me);
        setError(null);
      } catch (err) {
        // Token inválido, limpar
        apiClient.clearToken();
        setUser(null);
        setError(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (email: string, password: string, role: UserRole) => {
    setLoading(true);
    setError(null);

    try {
      const endpoint =
        role === "admin" ? "/api/admin/login" : "/api/auth/login";

      const response = await apiClient.fetch<{ token: string }>(endpoint, {
        method: "POST",
        body: JSON.stringify({ email, password }),
        includeAuth: false,
      });

      apiClient.setToken(response.token);

      // Load user data
      const userResponse = await apiClient.fetch<{ me: User }>("/api/me");
      setUser(userResponse.me);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao fazer login";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, name: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      await apiClient.fetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, name, password }),
        includeAuth: false,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao registrar";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiClient.clearToken();
    setUser(null);
    setError(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
}
