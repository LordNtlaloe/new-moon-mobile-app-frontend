// context/membership-plans-context/api.ts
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
        throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unable to connect to server'}`);
    }
};

const api = {
    // Get all membership plans
    getPlans: async (): Promise<{ plans: any[] }> => {
        console.log('MembershipPlans API: Getting all plans');

        const response = await enhancedFetch(endpoints.membership_plans, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch plans`);
        }

        const data: ApiResponse<{ plans: any[] }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch plans');
        }

        console.log('MembershipPlans API: Plans fetched:', data.payload.plans.length);
        return data.payload;
    },

    // Get plan by ID
    getPlanById: async (id: string): Promise<{ plan: any }> => {
        console.log('MembershipPlans API: Getting plan by ID', id);

        const response = await enhancedFetch(`${endpoints.membership_plans}/${id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch plan`);
        }

        const data: ApiResponse<{ plan: any }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch plan');
        }

        console.log('MembershipPlans API: Plan fetched:', data.payload.plan);
        return data.payload;
    },
};

export default api;