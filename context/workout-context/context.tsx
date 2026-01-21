import React, { createContext, FC, ReactNode, useCallback, useContext, useState } from 'react';
import { UserContext } from '../user-context/context';
import api from './api';
import { WorkoutContextType } from './types';

export const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export const WorkoutProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const userContext = useContext(UserContext);

    // ✅ FIX: Handle undefined context gracefully
    if (!userContext) {
        throw new Error('WorkoutProvider must be used within UserProvider');
    }

    // ✅ FIX: Now safe to destructure
    const { authToken } = userContext.state;
    const { refreshToken } = userContext.actions;

    const [workouts, setWorkouts] = useState<any[]>([]);
    const [trendingWorkouts, setTrendingWorkouts] = useState<any[]>([]);
    const [todayWorkouts, setTodayWorkouts] = useState<any[]>([]);
    const [exercises, setExercises] = useState<any[]>([]);
    const [membershipInfo, setMembershipInfo] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Helper for authenticated requests with auto-refresh
    const makeAuthenticatedRequest = useCallback(
        async <T,>(request: (token: string) => Promise<T>): Promise<T> => {
            if (!authToken) {
                throw new Error('No authentication token');
            }

            try {
                return await request(authToken);
            } catch (requestError: any) {
                if (
                    requestError.message?.includes('token') ||
                    requestError.message?.includes('auth') ||
                    requestError.message?.includes('expired') ||
                    requestError.message?.includes('Invalid')
                ) {
                    console.log('Token might be expired, attempting refresh...');
                    const newToken = await refreshToken();
                    if (newToken) {
                        return await request(newToken);
                    }
                }
                throw requestError;
            }
        },
        [authToken, refreshToken]
    );

    // Get all workouts
    const getAllWorkouts = useCallback(async (filters?: any): Promise<any[]> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('WorkoutContext: Getting all workouts...', filters);

            const response = await api.getAllWorkouts(filters);

            console.log('WorkoutContext: Workouts fetched:', response.workouts.length);
            setWorkouts(response.workouts);
            return response.workouts;
        } catch (err: any) {
            console.error('WorkoutContext: Get all workouts error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get trending workouts
    const getTrendingWorkouts = useCallback(async (): Promise<any[]> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('WorkoutContext: Getting trending workouts...');

            const response = await api.getTrendingWorkouts();

            console.log('WorkoutContext: Trending workouts fetched:', response.workouts.length);
            setTrendingWorkouts(response.workouts);
            return response.workouts;
        } catch (err: any) {
            console.error('WorkoutContext: Get trending workouts error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get today's workouts
    const getTodayWorkouts = useCallback(async (): Promise<any[]> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('WorkoutContext: Getting today workouts...');

            const response = await makeAuthenticatedRequest((token) =>
                api.getTodayWorkouts(token)
            );

            console.log('WorkoutContext: Today workouts fetched:', response.workouts.length);
            setTodayWorkouts(response.workouts);
            return response.workouts;
        } catch (err: any) {
            console.error('WorkoutContext: Get today workouts error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [makeAuthenticatedRequest]);

    // Get workout by ID
    const getWorkoutById = useCallback(async (id: string): Promise<any> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('WorkoutContext: Getting workout by ID...', id);

            const response = await api.getWorkoutById(id);

            console.log('WorkoutContext: Workout fetched:', response.workout);
            return response.workout;
        } catch (err: any) {
            console.error('WorkoutContext: Get workout error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get exercises
    const getExercises = useCallback(async (filters?: any): Promise<any[]> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('WorkoutContext: Getting exercises...', filters);

            const response = await api.getExercises(filters);

            console.log('WorkoutContext: Exercises fetched:', response.exercises.length);
            setExercises(response.exercises);
            return response.exercises;
        } catch (err: any) {
            console.error('WorkoutContext: Get exercises error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get exercises by tier
    const getExercisesByTier = useCallback(async (tier: string): Promise<any[]> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('WorkoutContext: Getting exercises by tier...', tier);

            const response = await makeAuthenticatedRequest((token) =>
                api.getExercisesByTier(tier, token)
            );

            console.log('WorkoutContext: Exercises by tier fetched:', response.exercises.length);
            return response.exercises;
        } catch (err: any) {
            console.error('WorkoutContext: Get exercises by tier error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [makeAuthenticatedRequest]);

    // Get membership info
    const getMembershipInfo = useCallback(async (): Promise<any> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('WorkoutContext: Getting membership info...');

            const response = await makeAuthenticatedRequest((token) =>
                api.getMembershipInfo(token)
            );

            console.log('WorkoutContext: Membership info fetched:', response.info);
            setMembershipInfo(response.info);
            return response.info;
        } catch (err: any) {
            console.error('WorkoutContext: Get membership info error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [makeAuthenticatedRequest]);

    // Refresh all workout data
    const refreshWorkouts = useCallback(async (): Promise<void> => {
        try {
            await Promise.all([
                getTrendingWorkouts(),
                getTodayWorkouts(),
                getMembershipInfo()
            ]);
        } catch (error) {
            console.error('Failed to refresh workout data:', error);
        }
    }, [getTrendingWorkouts, getTodayWorkouts, getMembershipInfo]);

    const contextValue: WorkoutContextType = {
        state: {
            workouts,
            trendingWorkouts,
            todayWorkouts,
            exercises,
            membershipInfo,
            isLoading,
            error,
        },
        actions: {
            getAllWorkouts,
            getWorkoutById,
            getTrendingWorkouts,
            getTodayWorkouts,
            getExercises,
            getExercisesByTier,
            getMembershipInfo,
            refreshWorkouts,
        },
    };

    return (
        <WorkoutContext.Provider value={contextValue}>
            {children}
        </WorkoutContext.Provider>
    );
};