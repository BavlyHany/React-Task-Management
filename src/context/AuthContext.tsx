import React, { createContext, useState, useCallback } from 'react';
import {
  User,
  LoginData,
  RegisterData,
} from '../types';
import {
  loginUser,
  registerUser,
  logout as apiLogout,
  getMe,
  isAuthenticated as checkAuth,
} from '../api/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    return checkAuth() ? getMe() : null;
  });

  const login = useCallback(async (data: LoginData) => {
    const response = await loginUser(data);
    setUser(response.user);
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    const response = await registerUser(data);
    setUser(response.user);
  }, []);

  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};