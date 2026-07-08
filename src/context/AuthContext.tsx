import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/config';
import { useCurrentUser } from '../hooks/useApi';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuthenticated: (value: boolean) => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  setAuthenticated: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const { data: user, isError, isLoading: userLoading } = useCurrentUser(hasToken === true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.TOKEN).then(token => {
      setHasToken(!!token);
    });
  }, []);

  useEffect(() => {
    if (hasToken === null) return;
    if (!hasToken) {
      setIsAuthenticated(false);
      setIsLoading(false);
      return;
    }
    if (!userLoading) {
      setIsAuthenticated(!!user && !isError);
      setIsLoading(false);
    }
  }, [hasToken, user, isError, userLoading]);

  const setAuthenticated = (value: boolean) => {
    setIsAuthenticated(value);
    if (!value) {
      AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER]);
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, setAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
