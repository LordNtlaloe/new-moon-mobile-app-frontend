import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import useUser from '../user-context/hook';
import dashboardApi, { DashboardStats, TimeSeriesData } from './api';

interface DashboardState {
    stats: DashboardStats | null;
    loading: boolean;
    error: string | null;
    timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly';
    selectedMetric: 'users' | 'clients' | 'measurements' | 'nutrition';
    timeSeriesData: TimeSeriesData[] | null;
    refreshing: boolean;
}

interface DashboardActions {
    fetchDashboardStats: (customTimeframe?: 'daily' | 'weekly' | 'monthly' | 'yearly') => Promise<void>;
    refreshDashboard: () => Promise<void>;
    setTimeframe: (timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly') => void;
    setSelectedMetric: (metric: 'users' | 'clients' | 'measurements' | 'nutrition') => void;
    fetchTimeSeriesData: () => Promise<void>;
    exportDashboardData: (format: 'csv' | 'json') => Promise<string | any>;
    clearError: () => void;
}

interface DashboardContextType {
    state: DashboardState;
    actions: DashboardActions;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const useDashboard = () => {
    const context = useContext(DashboardContext);
    if (!context) {
        throw new Error('useDashboard must be used within a DashboardProvider');
    }
    return context;
};

interface DashboardProviderProps {
    children: ReactNode;
}

export const DashboardProvider: React.FC<DashboardProviderProps> = ({ children }) => {
    const { authToken, isAuthenticated } = useUser();
    const [state, setState] = useState<DashboardState>({
        stats: null,
        loading: false,
        error: null,
        timeframe: 'monthly',
        selectedMetric: 'users',
        timeSeriesData: null,
        refreshing: false,
    });

    const clearError = useCallback(() => {
        setState(prev => ({ ...prev, error: null }));
    }, []);

    const fetchDashboardStats = useCallback(async (customTimeframe?: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
        if (!authToken || !isAuthenticated) {
            setState(prev => ({ ...prev, error: 'Not authenticated' }));
            return;
        }

        setState(prev => ({ ...prev, loading: true, error: null }));

        try {
            console.log('Fetching dashboard stats with timeframe:', customTimeframe || state.timeframe);
            const stats = await dashboardApi.getDashboardStats(authToken, customTimeframe || state.timeframe);
            setState(prev => ({ ...prev, stats, loading: false }));
        } catch (error: any) {
            console.error('Error fetching dashboard stats:', error);
            setState(prev => ({
                ...prev,
                error: error.message || 'Failed to fetch dashboard statistics',
                loading: false,
            }));
        }
    }, [authToken, isAuthenticated, state.timeframe]);

    const fetchTimeSeriesData = useCallback(async () => {
        if (!authToken || !isAuthenticated) {
            setState(prev => ({ ...prev, error: 'Not authenticated' }));
            return;
        }

        try {
            console.log('Fetching time series data for:', {
                metric: state.selectedMetric,
                timeframe: state.timeframe
            });

            const data = await dashboardApi.getTimeSeriesData(
                authToken,
                state.selectedMetric,
                state.timeframe
            );

            console.log('Time series data received:', data);
            setState(prev => ({ ...prev, timeSeriesData: data.data, error: null }));
        } catch (error: any) {
            console.error('Error fetching time series data:', error);
            setState(prev => ({
                ...prev,
                error: error.message || 'Failed to fetch time series data',
                timeSeriesData: null
            }));
        }
    }, [authToken, isAuthenticated, state.selectedMetric, state.timeframe]);

    const refreshDashboard = useCallback(async () => {
        if (!authToken || !isAuthenticated) return;

        setState(prev => ({ ...prev, refreshing: true, error: null }));
        try {
            await Promise.all([fetchDashboardStats(), fetchTimeSeriesData()]);
        } catch (error) {
            console.error('Error refreshing dashboard:', error);
        } finally {
            setState(prev => ({ ...prev, refreshing: false }));
        }
    }, [authToken, isAuthenticated, fetchDashboardStats, fetchTimeSeriesData]);

    const setTimeframe = useCallback((timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
        setState(prev => ({ ...prev, timeframe, error: null }));
    }, []);

    const setSelectedMetric = useCallback((metric: 'users' | 'clients' | 'measurements' | 'nutrition') => {
        setState(prev => ({ ...prev, selectedMetric: metric, error: null }));
    }, []);

    const exportDashboardData = useCallback(async (format: 'csv' | 'json' = 'json') => {
        if (!authToken) throw new Error('No authentication token');

        try {
            return await dashboardApi.exportDashboardData(authToken, format, state.timeframe);
        } catch (error: any) {
            console.error('Error exporting dashboard data:', error);
            throw error;
        }
    }, [authToken, state.timeframe]);

    // Fetch dashboard stats when timeframe changes or on mount
    useEffect(() => {
        if (authToken && isAuthenticated) {
            fetchDashboardStats();
        }
    }, [authToken, isAuthenticated, state.timeframe]);

    // Fetch time series data when metric or timeframe changes
    useEffect(() => {
        if (authToken && isAuthenticated) {
            fetchTimeSeriesData();
        }
    }, [authToken, isAuthenticated, state.timeframe, state.selectedMetric]);

    const contextValue: DashboardContextType = {
        state,
        actions: {
            fetchDashboardStats,
            refreshDashboard,
            setTimeframe,
            setSelectedMetric,
            fetchTimeSeriesData,
            exportDashboardData,
            clearError,
        },
    };

    return (
        <DashboardContext.Provider value={contextValue}>
            {children}
        </DashboardContext.Provider>
    );
};