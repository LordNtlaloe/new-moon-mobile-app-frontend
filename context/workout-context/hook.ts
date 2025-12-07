// context/workout-context/hook.ts
import { useContext } from 'react';
import { WorkoutContext } from './context';

export const useWorkout = () => {
    const context = useContext(WorkoutContext);
    if (!context) {
        throw new Error('useWorkout must be used within a WorkoutProvider');
    }

    const {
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
    } = context;

    return {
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
};

export default useWorkout;