import endpoints from "../../constants/endpoints";

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    phone?: string;
    avatar?: string;
    dateOfBirth?: string | null;
    gender?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    payload: T;
    error?: {
        message: string;
        status: number;
        code: number;
    };
}

export interface LoginData {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
    phone?: string;
}

export interface UpdateProfileData {
    firstName: string;
    lastName: string;
    phone?: string;
    dateOfBirth?: string | null;
    gender?: string | null;
}

// Enhanced fetch with timeout and better error handling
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

        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('Request timeout - server is not responding');
        }

        // Network errors (no connection, CORS, etc.)
        throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unable to connect to server'}`);
    }
};

const api = {
    // Login user
    login: async (loginData: LoginData): Promise<{ user: User; accessToken: string; refreshToken: string }> => {
        console.log('API: Logging in user', { endpoint: endpoints.login });

        const response = await enhancedFetch(endpoints.login, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData),
        });

        console.log('Login response status:', response.status);

        if (!response.ok) {
            let errorMessage = `HTTP ${response.status}: Failed to login`;

            try {
                const errorData = await response.json();
                errorMessage = errorData?.error?.message || errorMessage;
            } catch (parseError) {
                try {
                    const text = await response.text();
                    if (text) errorMessage = text;
                } catch (textError) {
                    // Ignore text parsing errors
                }
            }

            throw new Error(errorMessage);
        }

        const data: ApiResponse<{ user: User; accessToken: string; refreshToken: string }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Login failed');
        }

        console.log('API: User logged in:', data.payload.user);
        return data.payload;
    },

    // Register user
    register: async (registerData: RegisterData): Promise<{ user: User; accessToken: string; refreshToken: string }> => {
        console.log('API: Registering user', { endpoint: endpoints.register });

        const response = await enhancedFetch(endpoints.register, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(registerData),
        });

        console.log('Register response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to register user`);
        }

        const data: ApiResponse<{ user: User; accessToken: string; refreshToken: string }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Registration failed');
        }

        console.log('API: User registered:', data.payload.user);
        return data.payload;
    },

    // Get current user (protected route)
    getCurrentUser: async (token: string): Promise<User> => {
        console.log('API: Getting current user with token');

        const response = await enhancedFetch(endpoints.current_user, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch current user`);
        }

        const data: ApiResponse<User> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch user data');
        }

        console.log('API: Current user fetched:', data.payload);
        return data.payload;
    },

    // Get user profile (with additional fields)
    getUserProfile: async (token: string): Promise<User> => {
        console.log('API: Getting user profile');

        const response = await enhancedFetch(endpoints.user_profile, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch user profile`);
        }

        const data: ApiResponse<User> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch user profile');
        }

        console.log('API: User profile fetched:', data.payload);
        return data.payload;
    },

    // Update user profile
    updateUserProfile: async (userData: UpdateProfileData, token: string): Promise<User> => {
        console.log('API: Updating user profile', userData);

        const response = await enhancedFetch(endpoints.update_profile, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(userData),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to update profile`);
        }

        const data: ApiResponse<User> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Profile update failed');
        }

        console.log('API: User profile updated:', data.payload);
        return data.payload;
    },

    // Update profile picture
    updateProfilePicture: async (avatar: string, token: string): Promise<{ avatar: string }> => {
        console.log('API: Updating profile picture');

        const response = await enhancedFetch(endpoints.update_profile_picture, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ avatar }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to update profile picture`);
        }

        const data: ApiResponse<{ avatar: string }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Profile picture update failed');
        }

        console.log('API: Profile picture updated');
        return data.payload;
    },

    // Remove profile picture
    removeProfilePicture: async (token: string): Promise<{ avatar: string | null }> => {
        console.log('API: Removing profile picture');

        const response = await enhancedFetch(endpoints.remove_profile_picture, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to remove profile picture`);
        }

        const data: ApiResponse<{ avatar: string | null }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Profile picture removal failed');
        }

        console.log('API: Profile picture removed');
        return data.payload;
    },

    // Logout user
    logout: async (token: string): Promise<void> => {
        console.log('API: Logging out user');

        const response = await enhancedFetch(endpoints.logout, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            console.warn('Logout API call failed:', errorData?.error?.message);
            return;
        }

        console.log('API: User logged out');
    },

    // Refresh token
    refreshToken: async (refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> => {
        console.log('API: Refreshing token');

        const response = await enhancedFetch(endpoints.refresh_token, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refreshToken }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to refresh token`);
        }

        const data: ApiResponse<{ accessToken: string; refreshToken: string }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Token refresh failed');
        }

        console.log('API: Token refreshed successfully');
        return data.payload;
    },
};

export default api;