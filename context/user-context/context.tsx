import * as SecureStore from 'expo-secure-store';
import React, { createContext, FC, ReactNode, useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import api from './api';
import { Context, LoginData, RegisterData, UpdateProfileData, User } from './types';

// ✅ FIX: Change default value to undefined
export const UserContext = createContext<Context | undefined>(undefined);

// Secure storage keys
const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

// Platform-specific storage
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  },

  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  },

  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  }
};

export const UserProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Storage functions
  const storeTokens = useCallback(async (token: string, refreshToken: string) => {
    try {
      await storage.setItem(TOKEN_KEY, token);
      await storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      setAuthToken(token);
    } catch (error) {
      console.error('Error storing tokens:', error);
    }
  }, []);

  const getStoredToken = useCallback(async (): Promise<string | null> => {
    try {
      return await storage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }, []);

  const getStoredRefreshToken = useCallback(async (): Promise<string | null> => {
    try {
      return await storage.getItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }, []);

  const clearTokens = useCallback(async () => {
    try {
      await storage.removeItem(TOKEN_KEY);
      await storage.removeItem(REFRESH_TOKEN_KEY);
      setAuthToken(null);
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }, []);

  // Token refresh function
  const refreshAuthToken = useCallback(async (): Promise<string | null> => {
    try {
      const refreshToken = await getStoredRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await api.refreshToken(refreshToken);
      await storeTokens(response.accessToken, response.refreshToken);
      return response.accessToken;
    } catch (error) {
      console.error('Token refresh failed:', error);
      await clearTokens();
      setCurrentUser(null);
      return null;
    }
  }, [getStoredRefreshToken, storeTokens, clearTokens]);

  // Helper for authenticated requests with auto-refresh
  const makeAuthenticatedRequest = useCallback(
    async <T,>(request: (token: string) => Promise<T>): Promise<T> => {
      const token = await getStoredToken();

      if (!token) {
        throw new Error('No authentication token');
      }

      try {
        return await request(token);
      } catch (requestError: any) {
        if (
          requestError.message?.includes('token') ||
          requestError.message?.includes('auth') ||
          requestError.message?.includes('expired') ||
          requestError.message?.includes('Invalid')
        ) {
          console.log('Token might be expired, attempting refresh...');
          const newToken = await refreshAuthToken();
          if (newToken) {
            return await request(newToken);
          }
        }
        throw requestError;
      }
    },
    [getStoredToken, refreshAuthToken]
  );

  // Login user
  const login = useCallback(
    async (loginData: LoginData): Promise<User> => {
      setIsLoading(true);
      setError(null);
      try {
        console.log('UserContext: Logging in user...', loginData);

        const response = await api.login(loginData);
        console.log('UserContext: Login successful:', response.user);

        await storeTokens(response.accessToken, response.refreshToken);

        setCurrentUser(response.user);
        return response.user;
      } catch (err: any) {
        console.error('UserContext: Login error:', err);
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [storeTokens]
  );

  // Register user
  const register = useCallback(
    async (registerData: RegisterData): Promise<User> => {
      setIsLoading(true);
      setError(null);
      try {
        console.log('UserContext: Registering user...', registerData);

        const response = await api.register(registerData);
        console.log('UserContext: Registration successful:', response.user);

        await storeTokens(response.accessToken, response.refreshToken);

        setCurrentUser(response.user);
        return response.user;
      } catch (err: any) {
        console.error('UserContext: Registration error:', err);
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [storeTokens]
  );

  // Get current user
  const getCurrentUser = useCallback(
    async (): Promise<User | null> => {
      setIsLoading(true);
      setError(null);
      try {
        console.log('UserContext: Getting current user...');

        const user = await makeAuthenticatedRequest((token) =>
          api.getCurrentUser(token)
        );

        console.log('UserContext: Current user fetched:', user);
        setCurrentUser(user);
        return user;
      } catch (err: any) {
        console.error('UserContext: Get current user error:', err);
        setError(err.message);
        await clearTokens();
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [makeAuthenticatedRequest, clearTokens]
  );

  // Get user profile (with additional fields)
  const getUserProfile = useCallback(
    async (): Promise<User | null> => {
      setIsLoading(true);
      setError(null);
      try {
        console.log('UserContext: Getting user profile...');

        const user = await makeAuthenticatedRequest((token) =>
          api.getUserProfile(token)
        );

        console.log('UserContext: User profile fetched:', user);
        setCurrentUser(user);
        return user;
      } catch (err: any) {
        console.error('UserContext: Get user profile error:', err);
        setError(err.message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [makeAuthenticatedRequest]
  );

  // Update user profile
  const updateUserProfile = useCallback(
    async (userData: UpdateProfileData): Promise<User> => {
      setIsLoading(true);
      setError(null);
      try {
        console.log('UserContext: Updating user profile...', userData);

        const updatedUser = await makeAuthenticatedRequest((token) =>
          api.updateUserProfile(userData, token)
        );

        console.log('UserContext: User profile updated:', updatedUser);
        setCurrentUser(updatedUser);
        return updatedUser;
      } catch (err: any) {
        console.error('UserContext: Update profile error:', err);
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [makeAuthenticatedRequest]
  );

  // Update profile picture
  const updateProfilePicture = useCallback(
    async (avatar: string): Promise<{ avatar: string }> => {
      setIsLoading(true);
      setError(null);
      try {
        console.log('UserContext: Updating profile picture...');

        const result = await makeAuthenticatedRequest((token) =>
          api.updateProfilePicture(avatar, token)
        );

        console.log('UserContext: Profile picture updated');

        // Update local user state
        if (currentUser) {
          setCurrentUser({
            ...currentUser,
            avatar: result.avatar
          });
        }

        return result;
      } catch (err: any) {
        console.error('UserContext: Update profile picture error:', err);
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [makeAuthenticatedRequest, currentUser]
  );

  // Remove profile picture
  const removeProfilePicture = useCallback(
    async (): Promise<{ avatar: string | null }> => {
      setIsLoading(true);
      setError(null);
      try {
        console.log('UserContext: Removing profile picture...');

        const result = await makeAuthenticatedRequest((token) =>
          api.removeProfilePicture(token)
        );

        console.log('UserContext: Profile picture removed');

        // Update local user state
        if (currentUser) {
          setCurrentUser({
            ...currentUser,
            avatar: result.avatar
          });
        }

        return result;
      } catch (err: any) {
        console.error('UserContext: Remove profile picture error:', err);
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [makeAuthenticatedRequest, currentUser]
  );

  // Logout user
  const logout = useCallback(
    async (): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        console.log('UserContext: Logging out user...');

        await makeAuthenticatedRequest((token) => api.logout(token));

        await clearTokens();
        setCurrentUser(null);
        console.log('UserContext: Logout successful');
      } catch (err: any) {
        console.error('UserContext: Logout error:', err);
        setError(err.message);
        await clearTokens();
        setCurrentUser(null);
      } finally {
        setIsLoading(false);
      }
    },
    [makeAuthenticatedRequest, clearTokens]
  );

  // Refresh token (public method)
  const refreshToken = useCallback(
    async (): Promise<string | null> => {
      return await refreshAuthToken();
    },
    [refreshAuthToken]
  );

  // Auto-fetch current user when app starts or token exists
  useEffect(() => {
    const initializeUser = async () => {
      try {
        const token = await getStoredToken();
        if (token) {
          setAuthToken(token);
          await getCurrentUser();
        }
      } catch (error) {
        console.error('Failed to initialize user:', error);
      } finally {
        setIsInitialized(true);
      }
    };

    initializeUser();
  }, [getStoredToken, getCurrentUser]);

  const contextValue: Context = {
    state: {
      currentUser,
      isLoading,
      error,
      authToken,
      isInitialized,
      isAuthenticated: !!currentUser && !!authToken,
    },
    actions: {
      login,
      register,
      getCurrentUser,
      getUserProfile,
      updateUserProfile,
      updateProfilePicture,
      removeProfilePicture,
      logout,
      refreshToken,
    },
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
};