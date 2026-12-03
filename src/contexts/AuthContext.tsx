import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, Role } from '../types';
import { authApi } from '../api/auth.api';

export const LAST_ACTIVITY_KEY = 'slipz_last_activity';
export const MAX_SESSION_INACTIVE_MS = 24 * 60 * 60 * 1000; // 1 Hari (24 Jam)

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshSession: () => Promise<void>;
  recordActivity: () => void;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('slipz_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('slipz_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const recordActivity = useCallback(() => {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('slipz_token');
    localStorage.removeItem('slipz_user');
    localStorage.removeItem(LAST_ACTIVITY_KEY);
  }, []);

  const refreshSession = useCallback(async () => {
    const data = await authApi.refresh();
    setToken(data.accessToken);
    setUser(data.user);
    localStorage.setItem('slipz_token', data.accessToken);
    localStorage.setItem('slipz_user', JSON.stringify(data.user));
    recordActivity();
  }, [recordActivity]);

  useEffect(() => {
    const verifyUser = async () => {
      if (token) {
        // Cek apakah sesi sudah tidak aktif/login lebih dari 1 hari (24 jam)
        const savedActivity = localStorage.getItem(LAST_ACTIVITY_KEY);
        if (savedActivity) {
          const elapsed = Date.now() - Number(savedActivity);
          if (!Number.isNaN(elapsed) && elapsed >= MAX_SESSION_INACTIVE_MS) {
            logout();
            setIsLoading(false);
            return;
          }
        } else {
          recordActivity();
        }

        try {
          const me = await authApi.getMe();
          setUser(me);
          localStorage.setItem('slipz_user', JSON.stringify(me));
        } catch {
          logout();
        }
      }
      setIsLoading(false);
    };

    verifyUser();
  }, [token, logout, recordActivity]);

  const login = async (username: string, password: string) => {
    const data = await authApi.login(username, password);
    setToken(data.accessToken);
    setUser(data.user);
    localStorage.setItem('slipz_token', data.accessToken);
    localStorage.setItem('slipz_user', JSON.stringify(data.user));
    recordActivity();
  };

  const hasRole = (...roles: Role[]): boolean => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true; // Superadmin has all access
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, logout, refreshSession, recordActivity, hasRole }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};
