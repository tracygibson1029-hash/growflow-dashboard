import React, { createContext, useState, useEffect, useCallback } from 'react';
import type { User } from '../types';
import * as authApi from '../api/auth';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, company?: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('growflow_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      authApi
        .getMe()
        .then((userData) => {
          setUser(userData);
          localStorage.setItem('growflow_user', JSON.stringify(userData));
        })
        .catch(() => {
          // Token invalid or expired
          setToken(null);
          localStorage.removeItem('growflow_token');
          localStorage.removeItem('growflow_user');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem('growflow_token', response.token);
    localStorage.setItem('growflow_user', JSON.stringify(response.user));
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, company?: string) => {
    const response = await authApi.register({ name, email, password, company });
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem('growflow_token', response.token);
    localStorage.setItem('growflow_user', JSON.stringify(response.user));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('growflow_token');
    localStorage.removeItem('growflow_user');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}