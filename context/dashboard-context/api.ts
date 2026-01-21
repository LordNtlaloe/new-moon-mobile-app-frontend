// services/dashboard-api.ts
import endpoints from "../../constants/endpoints";

export interface DashboardStats {
    overview: OverviewStats;
    users: UserStats;
    clients: ClientStats;
    staff: StaffStats;
    healthMetrics: HealthMetrics;
    engagement: EngagementStats;
    charts: ChartData;
    recentActivities: RecentActivity[];
    topPerforming: TopPerformingStats;
    kpis: KPI[];
}

export interface OverviewStats {
    totalUsers: number;
    totalClients: number;
    totalStaff: number;
    activeUsers: number;
    newUsersThisMonth: number;
    userGrowthRate: number;
}

export interface UserStats {
    byRole: {
        client: number;
        trainer: number;
        admin: number;
    };
    byVerification: {
        verified: number;
        unverified: number;
    };
    byGender: {
        male: number;
        female: number;
        other: number;
    };
    registrationTrend: MonthlyTrend[];
}

export interface ClientStats {
    totalClients: number;
    clientsWithTrainers: number;
    avgTargetWeight: number;
    demographics: {
        byAgeGroup: AgeGroupStats[];
        byGender: GenderStats[];
    };
    lifestyle: {
        smokers: number;
        alcoholConsumers: number;
    };
    progress: {
        clientsWithMeasurements: number;
        avgMeasurementsPerClient: number;
    };
}

export interface StaffStats {
    totalStaff: number;
    byDepartment: DepartmentStats[];
    activeTrainers: number;
    avgClientsPerTrainer: number;
    staffLoad: TrainerLoad[];
}

export interface HealthMetrics {
    medicalConditions: {
        total: number;
        topConditions: ConditionStats[];
    };
    allergies: {
        total: number;
        topAllergens: AllergenStats[];
    };
    medications: {
        total: number;
    };
    injuries: {
        total: number;
        active: number;
    };
}

export interface EngagementStats {
    avgNutritionLogs: number;
    clientsWithGoals: number;
    goalsAchieved: number;
    goalCompletionRate: number;
    activeClients: number;
    retentionRate: number;
}

export interface ChartData {
    userGrowth: TimeSeriesData[];
    clientEnrollment: TimeSeriesData[];
    departmentDistribution: DepartmentStats[];
    genderDistribution: GenderStats[];
    ageDistribution: BarChartData[];
    mealTypeDistribution: MealTypeStats[];
    measurementTrend: LineChartData[];
    trainerPerformance: BarChartData[];
}

export interface RecentActivity {
    id: string;
    type: 'user_registration' | 'client_created' | 'measurement_logged' | 'goal_achieved' | 'staff_assigned';
    description: string;
    timestamp: Date;
    userId?: string;
    clientName?: string;
    staffName?: string;
}

export interface TopPerformingStats {
    topTrainers: TopTrainer[];
    mostImprovedClients: ImprovedClient[];
    mostActiveClients: ActiveClient[];
}

export interface KPI {
    name: string;
    value: number;
    target: number;
    unit: string;
    trend: 'up' | 'down' | 'stable';
    change: number;
}

export interface MonthlyTrend {
    month: string;
    count: number;
    growth: number;
}

export interface AgeGroupStats {
    group: string;
    count: number;
    percentage: number;
}

export interface GenderStats {
    gender: string;
    count: number;
    percentage: number;
}

export interface DepartmentStats {
    department: string;
    count: number;
    percentage: number;
}

export interface TrainerLoad {
    trainerId: string;
    trainerName: string;
    clientCount: number;
    department: string;
}

export interface ConditionStats {
    condition: string;
    count: number;
}

export interface AllergenStats {
    allergen: string;
    count: number;
}

export interface TimeSeriesData {
    date: string;
    value: number;
}

export interface PieChartData {
    name: string;
    value: number;
    percentage: number;
}

export interface BarChartData {
    name: string;
    value: number;
}

export interface LineChartData {
    date: string;
    weight: number;
    waist: number;
    chest: number;
}

export interface TopTrainer {
    id: string;
    name: string;
    department: string;
    clientCount: number;
    avgClientProgress: number;
    satisfactionScore: number;
}

export interface ImprovedClient {
    id: string;
    name: string;
    weightLoss: number;
    measurements: number;
    trainerName: string;
}

export interface ActiveClient {
    id: string;
    name: string;
    logsCount: number;
    lastActive: Date;
}

interface MealTypeStats {
    mealType: string;
    count: number;
    percentage: number;
}

interface ApiResponse<T> {
    success: boolean;
    payload: T;
    error?: {
        message: string;
        status: number;
        code: number;
    };
}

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

export const dashboardApi = {
    // Get complete dashboard stats
    getDashboardStats: async (token: string, timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly'): Promise<DashboardStats> => {
        console.log('Dashboard API: Fetching dashboard stats');

        const response = await enhancedFetch(`${endpoints.dashboard_stats}?timeframe=${timeframe}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch dashboard stats`);
        }

        const data: ApiResponse<DashboardStats> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch dashboard stats');
        }

        console.log('Dashboard API: Stats fetched successfully');
        return data.payload;
    },

    // Get specific widgets data
    getDashboardWidgets: async (token: string, widgets: string[] = ['overview', 'kpis', 'recent']): Promise<any> => {
        console.log('Dashboard API: Fetching dashboard widgets');

        const response = await enhancedFetch(
            `${endpoints.dashboard_widgets}?widgets=${widgets.join(',')}`,
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch dashboard widgets`);
        }

        const data: ApiResponse<any> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch dashboard widgets');
        }

        return data.payload;
    },

    // Get time series data for charts
    getTimeSeriesData: async (
        token: string,
        metric: 'users' | 'clients' | 'measurements' | 'nutrition',
        timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly'
    ): Promise<{ metric: string; timeframe: string; data: TimeSeriesData[] }> => {
        console.log('Dashboard API: Fetching time series data');

        const response = await enhancedFetch(
            `${endpoints.dashboard_timeseries}?metric=${metric}&timeframe=${timeframe}`,
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch time series data`);
        }

        const data: ApiResponse<{ metric: string; timeframe: string; data: TimeSeriesData[] }> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch time series data');
        }

        return data.payload;
    },

    // Get client analytics
    getClientAnalytics: async (token: string, clientId: string): Promise<any> => {
        console.log('Dashboard API: Fetching client analytics');

        const response = await enhancedFetch(endpoints.dashboard_client_analytics(clientId), {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch client analytics`);
        }

        const data: ApiResponse<any> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch client analytics');
        }

        return data.payload;
    },

    // Get trainer analytics
    getTrainerAnalytics: async (token: string, trainerId: string): Promise<any> => {
        console.log('Dashboard API: Fetching trainer analytics');

        const response = await enhancedFetch(endpoints.dashboard_trainer_analytics(trainerId), {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to fetch trainer analytics`);
        }

        const data: ApiResponse<any> = await response.json();

        if (!data.success) {
            throw new Error(data.error?.message || 'Failed to fetch trainer analytics');
        }

        return data.payload;
    },

    
    // Export dashboard data
    exportDashboardData: async (
        token: string,
        format: 'csv' | 'json' = 'json',
        timeframe: string = 'monthly'
    ): Promise<any> => {
        console.log('Dashboard API: Exporting dashboard data');

        const response = await enhancedFetch(
            `${endpoints.dashboard_export}?format=${format}&timeframe=${timeframe}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.error?.message || `HTTP ${response.status}: Failed to export dashboard data`);
        }

        if (format === 'csv') {
            return await response.text();
        }

        const data: ApiResponse<any> = await response.json();
        return data.payload;
    },
};

export default dashboardApi;