// hooks/useDashboard.ts
import endpoints from '@/constants/endpoints';
import { useCallback, useEffect, useState } from 'react';
import useUser from '../user-context/hook';
import { DashboardStats } from './api';
import { ApiResponse, DashboardFilters, ExportFormat, MetricType, Timeframe } from './types';

interface UseDashboardReturn {
    // State
    stats: DashboardStats | null;
    loading: boolean;
    error: string | null;
    timeframe: Timeframe;
    selectedMetric: MetricType;
    timeSeriesData: any[] | null;
    refreshing: boolean;

    // Actions
    fetchDashboardStats: (customTimeframe?: Timeframe) => Promise<void>;
    refreshDashboard: () => Promise<void>;
    setTimeframe: (timeframe: Timeframe) => void;
    setSelectedMetric: (metric: MetricType) => void;
    fetchTimeSeriesData: (metric?: MetricType, customTimeframe?: Timeframe) => Promise<void>;
    exportDashboardData: (format: ExportFormat) => Promise<any>;
    fetchWidgets: (widgets: string[]) => Promise<any>;
    fetchFilteredStats: (filters: DashboardFilters) => Promise<DashboardStats>;
}

export const useDashboard = (): UseDashboardReturn => {
    const { authToken, isAuthenticated } = useUser();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [timeframe, setTimeframe] = useState<Timeframe>('monthly');
    const [selectedMetric, setSelectedMetric] = useState<MetricType>('users');
    const [timeSeriesData, setTimeSeriesData] = useState<any[] | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    // Enhanced fetch with auth
    const authFetch = useCallback(
        async <T,>(url: string, options: RequestInit = {}): Promise<T> => {
            if (!authToken) {
                throw new Error('No authentication token');
            }

            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${authToken}`,
                    ...options.headers,
                },
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.error?.message || `HTTP ${response.status}`);
            }

            const data: ApiResponse<T> = await response.json();

            if (!data.success) {
                throw new Error(data.error?.message || 'Request failed');
            }

            return data.payload;
        },
        [authToken]
    );

    // Fetch dashboard stats
    const fetchDashboardStats = useCallback(
        async (customTimeframe?: Timeframe) => {
            if (!authToken || !isAuthenticated) return;

            setLoading(true);
            setError(null);

            try {
                const url = `${endpoints.dashboard_stats}?timeframe=${customTimeframe || timeframe}`;
                const data = await authFetch<DashboardStats>(url);
                setStats(data);
            } catch (err: any) {
                console.error('Error fetching dashboard stats:', err);
                setError(err.message || 'Failed to fetch dashboard statistics');
            } finally {
                setLoading(false);
            }
        },
        [authToken, isAuthenticated, timeframe, authFetch]
    );

    // Fetch time series data
    const fetchTimeSeriesData = useCallback(
        async (metric?: MetricType, customTimeframe?: Timeframe) => {
            if (!authToken || !isAuthenticated) return;

            try {
                const url = `${endpoints.dashboard_timeseries}?metric=${metric || selectedMetric}&timeframe=${customTimeframe || timeframe}`;
                const data = await authFetch<{ data: any[] }>(url);
                setTimeSeriesData(data.data);
            } catch (err: any) {
                console.error('Error fetching time series data:', err);
            }
        },
        [authToken, isAuthenticated, selectedMetric, timeframe, authFetch]
    );

    // Fetch specific widgets
    const fetchWidgets = useCallback(
        async (widgets: string[]) => {
            if (!authToken || !isAuthenticated) return {};

            try {
                const url = `${endpoints.dashboard_widgets}?widgets=${widgets.join(',')}`;
                return await authFetch<any>(url);
            } catch (err: any) {
                console.error('Error fetching widgets:', err);
                throw err;
            }
        },
        [authToken, isAuthenticated, authFetch]
    );

    // Fetch filtered stats
    const fetchFilteredStats = useCallback(
        async (filters: DashboardFilters) => {
            if (!authToken || !isAuthenticated) {
                throw new Error('Authentication required');
            }

            const queryParams = new URLSearchParams({
                timeframe: filters.timeframe,
                ...(filters.startDate && { startDate: filters.startDate.toISOString() }),
                ...(filters.endDate && { endDate: filters.endDate.toISOString() }),
                ...(filters.departments && { departments: filters.departments.join(',') }),
                ...(filters.gender && { gender: filters.gender.join(',') }),
            });

            const url = `${endpoints.dashboard_filtered_stats}?${queryParams.toString()}`;
            return await authFetch<DashboardStats>(url);
        },
        [authToken, isAuthenticated, authFetch]
    );

    // Export data
    const exportDashboardData = useCallback(
        async (format: ExportFormat = 'json') => {
            if (!authToken) {
                throw new Error('No authentication token');
            }

            try {
                const url = `${endpoints.dashboard_export}?format=${format}&timeframe=${timeframe}`;

                const response = await fetch(url, {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                });

                if (!response.ok) {
                    throw new Error(`Export failed: ${response.status}`);
                }

                if (format === 'csv') {
                    return await response.text();
                }

                return await response.json();
            } catch (err: any) {
                console.error('Error exporting data:', err);
                throw err;
            }
        },
        [authToken, timeframe]
    );

    // Refresh dashboard
    const refreshDashboard = useCallback(async () => {
        if (!authToken || !isAuthenticated) return;

        setRefreshing(true);
        try {
            await Promise.all([
                fetchDashboardStats(),
                fetchTimeSeriesData(),
            ]);
        } catch (err) {
            console.error('Error refreshing dashboard:', err);
        } finally {
            setRefreshing(false);
        }
    }, [authToken, isAuthenticated, fetchDashboardStats, fetchTimeSeriesData]);

    // Handle timeframe change
    const handleSetTimeframe = useCallback((newTimeframe: Timeframe) => {
        setTimeframe(newTimeframe);
    }, []);

    // Handle metric change
    const handleSetSelectedMetric = useCallback((metric: MetricType) => {
        setSelectedMetric(metric);
    }, []);

    // Initial data fetch
    useEffect(() => {
        if (authToken && isAuthenticated) {
            fetchDashboardStats();
        }
    }, [authToken, isAuthenticated, fetchDashboardStats]);

    // Update time series data when timeframe or metric changes
    useEffect(() => {
        if (authToken && isAuthenticated) {
            fetchTimeSeriesData();
        }
    }, [authToken, isAuthenticated, timeframe, selectedMetric, fetchTimeSeriesData]);

    return {
        // State
        stats,
        loading,
        error,
        timeframe,
        selectedMetric,
        timeSeriesData,
        refreshing,

        // Actions
        fetchDashboardStats,
        refreshDashboard,
        setTimeframe: handleSetTimeframe,
        setSelectedMetric: handleSetSelectedMetric,
        fetchTimeSeriesData,
        exportDashboardData,
        fetchWidgets,
        fetchFilteredStats,
    };
};

// Quick stats hook
export const useQuickStats = () => {
    const { stats } = useDashboard();

    const quickStats = stats ? [
        {
            label: 'Total Users',
            value: stats.overview.totalUsers.toString(),
            change: `${stats.overview.userGrowthRate > 0 ? '+' : ''}${stats.overview.userGrowthRate.toFixed(1)}%`,
            trend: stats.overview.userGrowthRate > 0 ? 'up' : 'down' as const,
            color: '#8b5cf6',
        },
        {
            label: 'Active Clients',
            value: stats.overview.activeUsers.toString(),
            change: '+12%',
            trend: 'up' as const,
            color: '#10b981',
        },
        {
            label: 'Total Trainers',
            value: stats.overview.totalStaff.toString(),
            change: '0%',
            trend: 'stable' as const,
            color: '#f59e0b',
        },
        {
            label: 'New This Month',
            value: stats.overview.newUsersThisMonth.toString(),
            change: '+8%',
            trend: 'up' as const,
            color: '#ef4444',
        },
    ] : [];

    return { quickStats };
};

// KPI summary hook
export const useKPISummary = () => {
    const { stats } = useDashboard();

    const kpiSummary = stats?.kpis?.map(kpi => ({
        title: kpi.name,
        value: kpi.value,
        target: kpi.target,
        unit: kpi.unit,
        progress: (kpi.value / kpi.target) * 100,
        status: kpi.value >= kpi.target ? 'exceeded' : kpi.value >= kpi.target * 0.8 ? 'good' : 'needs-work',
    })) || [];

    return { kpiSummary };
};

// Recent activities hook
export const useRecentActivities = (limit = 5) => {
    const { stats } = useDashboard();

    const activities = stats?.recentActivities
        ?.slice(0, limit)
        ?.map(activity => ({
            id: activity.id,
            title: activity.description,
            subtitle: activity.clientName || activity.staffName || 'System',
            timestamp: new Date(activity.timestamp),
            type: activity.type,
        })) || [];

    return { activities };
};

// Top performers hook
export const useTopPerformers = () => {
    const { stats } = useDashboard();

    const topPerformers = {
        trainers: stats?.topPerforming?.topTrainers || [],
        improvedClients: stats?.topPerforming?.mostImprovedClients || [],
        activeClients: stats?.topPerforming?.mostActiveClients || [],
    };

    return topPerformers;
};