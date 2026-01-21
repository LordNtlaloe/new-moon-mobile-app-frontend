// context/user-management-context/api.ts
import endpoints from "../../constants/endpoints";
import { BulkActionRequest, User, UserFilters, UserStats, UserWithDetails } from "./types";

// Enhanced fetch with timeout
const enhancedFetch = async (url: string, options: RequestInit = {}, timeout = 15000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw new Error(error instanceof Error ? error.message : 'Network error');
  }
};

// Helper function to transform user data from API
const transformUser = (user: any): User => {
  return {
    ...user,
    createdAt: typeof user.createdAt === 'string' ? new Date(user.createdAt) : user.createdAt,
    updatedAt: user.updatedAt ? (typeof user.updatedAt === 'string' ? new Date(user.updatedAt) : user.updatedAt) : undefined,
  };
};

// Helper function to transform user with details from API
const transformUserWithDetails = (user: any): UserWithDetails => {
  const transformed: any = {
    ...user,
    createdAt: typeof user.createdAt === 'string' ? new Date(user.createdAt) : user.createdAt,
    updatedAt: user.updatedAt ? (typeof user.updatedAt === 'string' ? new Date(user.updatedAt) : user.updatedAt) : undefined,
  };

  if (user.refreshTokens && Array.isArray(user.refreshTokens)) {
    transformed.refreshTokens = user.refreshTokens.map((token: any) => ({
      ...token,
      createdAt: typeof token.createdAt === 'string' ? new Date(token.createdAt) : token.createdAt,
      expiresAt: typeof token.expiresAt === 'string' ? new Date(token.expiresAt) : token.expiresAt,
    }));
  }

  return transformed;
};

export const userManagementApi = {
  // Get all users with filters
  getUsers: async (token: string, filters?: UserFilters): Promise<User[]> => {
    console.log('User Management API: Fetching users with filters:', filters);

    const queryParams = new URLSearchParams();
    if (filters?.role) queryParams.append('role', filters.role);
    if (filters?.isVerified !== undefined) queryParams.append('verified', filters.isVerified.toString());
    if (filters?.search) queryParams.append('query', filters.search);
    if (filters?.page) queryParams.append('page', filters.page.toString());
    if (filters?.limit) queryParams.append('limit', filters.limit.toString());
    if (filters?.sortBy) queryParams.append('sortBy', filters.sortBy);
    if (filters?.sortOrder) queryParams.append('sortOrder', filters.sortOrder);

    const url = `${endpoints.admin.users}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    const response = await enhancedFetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch users`);
    }

    const data = await response.json();
    console.log('User Management API: Raw response:', data);

    // Handle different response structures
    let users: any[] = [];

    // Check if response has payload property (your ApiResponse structure)
    if (data.payload && Array.isArray(data.payload)) {
      users = data.payload;
    }
    // Check if response is directly an array
    else if (Array.isArray(data)) {
      users = data;
    }
    // Check if response has a data property
    else if (data.data && Array.isArray(data.data)) {
      users = data.data;
    }
    // Check if response has users property
    else if (data.users && Array.isArray(data.users)) {
      users = data.users;
    }

    console.log('User Management API: Parsed users count:', users.length);

    // Transform users to ensure dates are Date objects
    return users.map(transformUser);
  },

  // Get user by ID
  getUserById: async (token: string, userId: string): Promise<UserWithDetails> => {
    console.log('User Management API: Fetching user by ID:', userId);

    const response = await enhancedFetch(endpoints.admin.userById(userId), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch user`);
    }

    const data = await response.json();
    const user = data.payload || data.data || data;

    return transformUserWithDetails(user);
  },

  // Get user statistics
  getUserStats: async (token: string): Promise<UserStats> => {
    console.log('User Management API: Fetching user statistics');

    const response = await enhancedFetch(endpoints.admin.userStats, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch user stats`);
    }

    const data = await response.json();
    return data.payload || data.data || data;
  },

  // Search users
  searchUsers: async (token: string, query: string): Promise<User[]> => {
    console.log('User Management API: Searching users:', query);

    const response = await enhancedFetch(`${endpoints.admin.userSearch}?query=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to search users`);
    }

    const data = await response.json();
    const users = data.payload || data.data || data || [];

    return Array.isArray(users) ? users.map(transformUser) : [];
  },

  // Update user
  updateUser: async (token: string, userId: string, data: Partial<User>): Promise<User> => {
    console.log('User Management API: Updating user:', userId, data);

    const response = await enhancedFetch(endpoints.admin.userById(userId), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to update user`);
    }

    const result = await response.json();
    const user = result.payload || result.data || result;

    return transformUser(user);
  },

  // Delete user
  deleteUser: async (token: string, userId: string): Promise<void> => {
    console.log('User Management API: Deleting user:', userId);

    const response = await enhancedFetch(endpoints.admin.userById(userId), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to delete user`);
    }
  },

  // Revoke user tokens
  revokeUserTokens: async (token: string, userId: string): Promise<void> => {
    console.log('User Management API: Revoking tokens for user:', userId);

    const response = await enhancedFetch(endpoints.admin.revokeTokens(userId), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to revoke tokens`);
    }
  },

  // Bulk actions
  bulkAction: async (token: string, request: BulkActionRequest): Promise<void> => {
    console.log('User Management API: Performing bulk action:', request);

    const response = await enhancedFetch(endpoints.admin.bulkActions, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to perform bulk action`);
    }
  },
};

export default userManagementApi;
