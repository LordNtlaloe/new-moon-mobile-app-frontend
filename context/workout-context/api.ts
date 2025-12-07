// context/workout-context/api.ts
import endpoints from "../../constants/endpoints";

export interface ApiResponse<T> {
    success: boolean;
    payload: T;
    error?: {
        message: string;
        status: number;
        code: number;
    };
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
    // Get all workouts
    getAllWorkouts: async (filters?: any): Promise<{ workouts: any[] }> => {
        console.log('Workout API: Getting all workouts', filters);

        const queryParams = new URLSearchParams();
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    queryParams.append(key, String(value));
                }
            });
        }

        const url = queryParams.toString() 
            ? `${endpoints.workouts}?${queryParams.toString()}`
            : endpoints.workouts;

        const response = await enhancedFetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch workouts`);
        }

        const data: ApiResponse<{ workouts: any[] }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch workouts');
        }

        console.log('Workout API: Workouts fetched:', data.payload.workouts.length);
        return data.payload;
    },

    // Get trending workouts
    getTrendingWorkouts: async (): Promise<{ workouts: any[] }> => {
        console.log('Workout API: Getting trending workouts');

        const response = await enhancedFetch(endpoints.workouts_trending, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch trending workouts`);
        }

        const data: ApiResponse<{ workouts: any[] }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch trending workouts');
        }

        console.log('Workout API: Trending workouts fetched:', data.payload.workouts.length);
        return data.payload;
    },

    // Get today's workouts
    getTodayWorkouts: async (token: string): Promise<{ workouts: any[] }> => {
        console.log('Workout API: Getting today workouts');

        const response = await enhancedFetch(endpoints.workouts_today, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch today workouts`);
        }

        const data: ApiResponse<{ workouts: any[] }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch today workouts');
        }

        console.log('Workout API: Today workouts fetched:', data.payload.workouts.length);
        return data.payload;
    },

    // Get workout by ID
    getWorkoutById: async (id: string): Promise<{ workout: any }> => {
        console.log('Workout API: Getting workout by ID', id);

        const response = await enhancedFetch(`${endpoints.workouts}/${id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch workout`);
        }

        const data: ApiResponse<{ workout: any }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch workout');
        }

        console.log('Workout API: Workout fetched:', data.payload.workout);
        return data.payload;
    },

    // Get exercises
    getExercises: async (filters?: any): Promise<{ exercises: any[] }> => {
        console.log('Workout API: Getting exercises', filters);

        const queryParams = new URLSearchParams();
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    queryParams.append(key, String(value));
                }
            });
        }

        const url = queryParams.toString() 
            ? `${endpoints.exercises}?${queryParams.toString()}`
            : endpoints.exercises;

        const response = await enhancedFetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch exercises`);
        }

        const data: ApiResponse<{ exercises: any[] }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch exercises');
        }

        console.log('Workout API: Exercises fetched:', data.payload.exercises.length);
        return data.payload;
    },

    // Get exercises by tier
    getExercisesByTier: async (tier: string, token: string): Promise<{ exercises: any[] }> => {
        console.log('Workout API: Getting exercises by tier', tier);

        const response = await enhancedFetch(`${endpoints.exercises}/tier/${tier}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch exercises by tier`);
        }

        const data: ApiResponse<{ exercises: any[] }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch exercises by tier');
        }

        console.log('Workout API: Exercises by tier fetched:', data.payload.exercises.length);
        return data.payload;
    },

    // Get membership info
    getMembershipInfo: async (token: string): Promise<{ info: any }> => {
        console.log('Workout API: Getting membership info');

        const response = await enhancedFetch(endpoints.membership_info, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch membership info`);
        }

        const data: ApiResponse<{ info: any }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch membership info');
        }

        console.log('Workout API: Membership info fetched:', data.payload.info);
        return data.payload;
    },
};

export default api;