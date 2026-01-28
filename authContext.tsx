
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthState } from './types';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const generateMockToken = () => Math.random().toString(36).substring(2) + "." + Math.random().toString(36).substring(2);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
  });

  useEffect(() => {
    const savedToken = localStorage.getItem('hd_token');
    const savedUser = localStorage.getItem('hd_user');
    if (savedToken && savedUser) {
      setAuth({
        token: savedToken,
        user: JSON.parse(savedUser),
        isAuthenticated: true,
      });
    }
  }, []);

  const login = async (email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (email && password) {
          const mockUser: User = {
            id: 'u-' + Math.random().toString(36).substr(2, 9),
            name: email.split('@')[0],
            email: email,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
          };
          const mockToken = generateMockToken();
          
          localStorage.setItem('hd_token', mockToken);
          localStorage.setItem('hd_user', JSON.stringify(mockUser));
          
          setAuth({
            user: mockUser,
            token: mockToken,
            isAuthenticated: true,
          });
          resolve();
        } else {
          reject(new Error("Invalid credentials"));
        }
      }, 800);
    });
  };

  const register = async (name: string, email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (name && email && password) {
          const mockUser: User = {
            id: 'u-' + Math.random().toString(36).substr(2, 9),
            name: name,
            email: email,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
          };
          const mockToken = generateMockToken();
          
          localStorage.setItem('hd_token', mockToken);
          localStorage.setItem('hd_user', JSON.stringify(mockUser));
          
          setAuth({
            user: mockUser,
            token: mockToken,
            isAuthenticated: true,
          });
          resolve();
        } else {
          reject(new Error("Registration failed. Please provide all details."));
        }
      }, 1000);
    });
  };

  const logout = () => {
    localStorage.removeItem('hd_token');
    localStorage.removeItem('hd_user');
    setAuth({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
