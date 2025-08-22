
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { decodeJwt } from 'jose';
import { useRouter } from 'next/navigation';

// In a real application, this would be replaced with a proper authentication client
// that interacts with a backend and manages JWTs.

type User = {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'agent' | 'user';
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const handleSession = useCallback(async (jwt: string | null) => {
    if (jwt) {
      try {
        const payload = decodeJwt(jwt) as User & { exp: number };
        if (payload.exp && payload.exp * 1000 > Date.now()) {
          setUser({
            _id: payload._id,
            name: payload.name,
            email: payload.email,
            role: payload.role,
          });
          setToken(jwt);
          localStorage.setItem('authToken', jwt);
        } else {
          // Token expired
          localStorage.removeItem('authToken');
          setUser(null);
          setToken(null);
        }
      } catch (e) {
        console.error("Failed to decode JWT", e);
        localStorage.removeItem('authToken');
        setUser(null);
        setToken(null);
      }
    } else {
        setUser(null);
        setToken(null);
        localStorage.removeItem('authToken');
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    handleSession(storedToken);
  }, [handleSession]);
  
  const login = (jwt: string) => {
    handleSession(jwt);
  };

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    router.push('/login');
  },[router]);


  const value = { user, token, login, logout, isLoading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
