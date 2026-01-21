// context/user-management-context/index.tsx
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import useUser from '../user-context/hook';
import userManagementApi from './api';
import { User, UserFilters, UserStats, UserWithDetails } from './types';

interface UserManagementState {
  users: User[];
  selectedUsers: string[];
  userStats: UserStats | null;
  currentUser: UserWithDetails | null;
  loading: boolean;
  loadingDetails: boolean;
  error: string | null;
  filters: UserFilters;
  searchResults: User[];
  bulkActionProgress: number;
}

interface UserManagementActions {
  fetchUsers: (filters?: UserFilters) => Promise<void>;
  fetchUserStats: () => Promise<void>;
  fetchUserById: (userId: string) => Promise<void>;
  searchUsers: (query: string) => Promise<void>;
  updateUser: (userId: string, data: Partial<User>) => Promise<User>;
  deleteUser: (userId: string) => Promise<void>;
  deleteUsers: (userIds: string[]) => Promise<void>;
  revokeUserTokens: (userId: string) => Promise<void>;
  verifyUsers: (userIds: string[]) => Promise<void>;
  unverifyUsers: (userIds: string[]) => Promise<void>;
  setFilters: (filters: UserFilters) => void;
  clearFilters: () => void;
  toggleUserSelection: (userId: string) => void;
  selectAllUsers: () => void;
  clearSelection: () => void;
  exportUsers: (format: 'csv' | 'json') => Promise<string>;
  bulkAction: (userIds: string[], action: string) => Promise<void>;
}

interface UserManagementContextType {
  state: UserManagementState;
  actions: UserManagementActions;
}

const UserManagementContext = createContext<UserManagementContextType | undefined>(undefined);

export const useUserManagement = () => {
  const context = useContext(UserManagementContext);
  if (!context) {
    throw new Error('useUserManagement must be used within a UserManagementProvider');
  }
  return context;
};

interface UserManagementProviderProps {
  children: ReactNode;
}

const DEFAULT_FILTERS: UserFilters = {
  page: 1,
  limit: 20,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export const UserManagementProvider: React.FC<UserManagementProviderProps> = ({ children }) => {
  const { authToken, isAuthenticated } = useUser();
  const [state, setState] = useState<UserManagementState>({
    users: [],
    selectedUsers: [],
    userStats: null,
    currentUser: null,
    loading: false,
    loadingDetails: false,
    error: null,
    filters: DEFAULT_FILTERS,
    searchResults: [],
    bulkActionProgress: 0,
  });

  // Use ref to always have latest filters (fixes stale closure)
  const filtersRef = useRef<UserFilters>(DEFAULT_FILTERS);

  // Update ref when filters change
  useEffect(() => {
    filtersRef.current = state.filters;
  }, [state.filters]);

  const fetchUsers = useCallback(async (customFilters?: UserFilters) => {
    if (!authToken || !isAuthenticated) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Use ref to get latest filters (avoids stale closure)
      const filters = customFilters || filtersRef.current;
      const users = await userManagementApi.getUsers(authToken, filters);

      setState(prev => ({
        ...prev,
        users: Array.isArray(users) ? users : [], // Ensure it's always an array
        filters: filters,
        loading: false,
      }));
    } catch (error: any) {
      console.error('Error fetching users:', error);
      setState(prev => ({
        ...prev,
        users: [], // Set to empty array on error
        error: error.message || 'Failed to fetch users',
        loading: false,
      }));
    }
  }, [authToken, isAuthenticated]); // Removed state.filters from dependency

  const fetchUserStats = useCallback(async () => {
    if (!authToken || !isAuthenticated) return;

    try {
      const stats = await userManagementApi.getUserStats(authToken);
      setState(prev => ({ ...prev, userStats: stats }));
    } catch (error: any) {
      console.error('Error fetching user stats:', error);
      setState(prev => ({ ...prev, userStats: null }));
    }
  }, [authToken, isAuthenticated]);

  const fetchUserById = useCallback(async (userId: string) => {
    if (!authToken || !isAuthenticated) return;

    setState(prev => ({ ...prev, loadingDetails: true, error: null }));

    try {
      const user = await userManagementApi.getUserById(authToken, userId);
      setState(prev => ({ ...prev, currentUser: user, loadingDetails: false }));
    } catch (error: any) {
      console.error('Error fetching user:', error);
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to fetch user details',
        loadingDetails: false,
      }));
    }
  }, [authToken, isAuthenticated]);

  const searchUsers = useCallback(async (query: string) => {
    if (!authToken || !isAuthenticated || !query.trim()) {
      setState(prev => ({ ...prev, searchResults: [] }));
      return;
    }

    try {
      const results = await userManagementApi.searchUsers(authToken, query);
      setState(prev => ({ ...prev, searchResults: Array.isArray(results) ? results : [] }));
    } catch (error: any) {
      console.error('Error searching users:', error);
      setState(prev => ({ ...prev, searchResults: [] }));
    }
  }, [authToken, isAuthenticated]);

  const updateUser = useCallback(async (userId: string, data: Partial<User>) => {
    if (!authToken || !isAuthenticated) throw new Error('Not authenticated');

    try {
      const updatedUser = await userManagementApi.updateUser(authToken, userId, data);

      // Update in local state
      setState(prev => ({
        ...prev,
        users: (prev.users || []).map(user =>
          user.id === userId ? { ...user, ...updatedUser } : user
        ),
        currentUser: prev.currentUser?.id === userId
          ? { ...prev.currentUser, ...updatedUser }
          : prev.currentUser,
      }));

      return updatedUser;
    } catch (error: any) {
      console.error('Error updating user:', error);
      throw error;
    }
  }, [authToken, isAuthenticated]);

  const deleteUser = useCallback(async (userId: string) => {
    if (!authToken || !isAuthenticated) throw new Error('Not authenticated');

    await userManagementApi.deleteUser(authToken, userId);

    // Remove from local state
    setState(prev => ({
      ...prev,
      users: (prev.users || []).filter(user => user.id !== userId),
      selectedUsers: (prev.selectedUsers || []).filter(id => id !== userId),
      currentUser: prev.currentUser?.id === userId ? null : prev.currentUser,
    }));
  }, [authToken, isAuthenticated]);

  const deleteUsers = useCallback(async (userIds: string[]) => {
    if (!authToken || !isAuthenticated) throw new Error('Not authenticated');

    const promises = userIds.map(userId => userManagementApi.deleteUser(authToken, userId));
    await Promise.all(promises);

    // Remove from local state
    setState(prev => ({
      ...prev,
      users: (prev.users || []).filter(user => !userIds.includes(user.id)),
      selectedUsers: [],
    }));
  }, [authToken, isAuthenticated]);

  const revokeUserTokens = useCallback(async (userId: string) => {
    if (!authToken || !isAuthenticated) throw new Error('Not authenticated');

    await userManagementApi.revokeUserTokens(authToken, userId);
  }, [authToken, isAuthenticated]);

  const verifyUsers = useCallback(async (userIds: string[]) => {
    if (!authToken || !isAuthenticated) throw new Error('Not authenticated');

    const updatePromises = userIds.map(userId =>
      userManagementApi.updateUser(authToken, userId, { isVerified: true })
    );

    await Promise.all(updatePromises);

    // Update local state
    setState(prev => ({
      ...prev,
      users: (prev.users || []).map(user =>
        userIds.includes(user.id) ? { ...user, isVerified: true } : user
      ),
      selectedUsers: [],
    }));
  }, [authToken, isAuthenticated]);

  const unverifyUsers = useCallback(async (userIds: string[]) => {
    if (!authToken || !isAuthenticated) throw new Error('Not authenticated');

    const updatePromises = userIds.map(userId =>
      userManagementApi.updateUser(authToken, userId, { isVerified: false })
    );

    await Promise.all(updatePromises);

    // Update local state
    setState(prev => ({
      ...prev,
      users: (prev.users || []).map(user =>
        userIds.includes(user.id) ? { ...user, isVerified: false } : user
      ),
      selectedUsers: [],
    }));
  }, [authToken, isAuthenticated]);

  const setFilters = useCallback((filters: UserFilters) => {
    setState(prev => ({ ...prev, filters: { ...prev.filters, ...filters } }));
  }, []);

  const clearFilters = useCallback(() => {
    setState(prev => ({
      ...prev,
      filters: DEFAULT_FILTERS,
      searchResults: [],
    }));
  }, []);

  const toggleUserSelection = useCallback((userId: string) => {
    setState(prev => {
      const isSelected = (prev.selectedUsers || []).includes(userId);
      return {
        ...prev,
        selectedUsers: isSelected
          ? (prev.selectedUsers || []).filter(id => id !== userId)
          : [...(prev.selectedUsers || []), userId],
      };
    });
  }, []);

  const selectAllUsers = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedUsers: (prev.users || []).map(user => user.id),
    }));
  }, []);

  const clearSelection = useCallback(() => {
    setState(prev => ({ ...prev, selectedUsers: [] }));
  }, []);

  const exportUsers = useCallback(async (format: 'csv' | 'json'): Promise<string> => {
    if (!authToken || !isAuthenticated) throw new Error('Not authenticated');

    // This would be implemented with your export endpoint
    throw new Error('Export not implemented yet');
  }, [authToken, isAuthenticated]);

  const bulkAction = useCallback(async (userIds: string[], action: string) => {
    if (!authToken || !isAuthenticated) throw new Error('Not authenticated');

    try {
      // Update progress
      const updateProgress = (progress: number) => {
        setState(prev => ({ ...prev, bulkActionProgress: progress }));
      };

      updateProgress(10);

      switch (action) {
        case 'delete':
          await deleteUsers(userIds);
          break;
        case 'verify':
          await verifyUsers(userIds);
          break;
        case 'unverify':
          await unverifyUsers(userIds);
          break;
        default:
          throw new Error(`Unknown bulk action: ${action}`);
      }

      updateProgress(100);
      setTimeout(() => updateProgress(0), 1000);
    } catch (error) {
      setState(prev => ({ ...prev, bulkActionProgress: 0 }));
      throw error;
    }
  }, [authToken, isAuthenticated, deleteUsers, verifyUsers, unverifyUsers]);

  const contextValue: UserManagementContextType = {
    state,
    actions: {
      fetchUsers,
      fetchUserStats,
      fetchUserById,
      searchUsers,
      updateUser,
      deleteUser,
      deleteUsers,
      revokeUserTokens,
      verifyUsers,
      unverifyUsers,
      setFilters,
      clearFilters,
      toggleUserSelection,
      selectAllUsers,
      clearSelection,
      exportUsers,
      bulkAction,
    },
  };

  return (
    <UserManagementContext.Provider value={contextValue}>
      {children}
    </UserManagementContext.Provider>
  );
};