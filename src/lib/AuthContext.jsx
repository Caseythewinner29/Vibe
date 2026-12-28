import React, { createContext, useContext, useEffect, useState } from 'react';
import { localClient } from '@/api/localClient';

// Vibe runs locally with no account and no server, so there is no login
// step: Casey is always signed in as herself, and her profile is stored
// on this device. This keeps the same shape the rest of the app expects.
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    localClient.auth.me().then(setUser).catch(() => {});
  }, []);

  const value = {
    user,
    isAuthenticated: true,
    isLoadingAuth: false,
    isLoadingPublicSettings: false,
    authError: null,
    appPublicSettings: null,
    logout: () => {},
    navigateToLogin: () => {},
    checkAppState: () => {},
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
