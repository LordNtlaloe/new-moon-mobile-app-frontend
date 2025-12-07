// context/workout-context/types.ts
export interface Exercise {
    id: string;
    name: string;
    description?: string;
    difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    duration: number;
    calories: number;
    image?: string;
    videoUrl?: string;
    instructions?: any;
    requiredTier: 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';
    createdAt: string;
    updatedAt: string;
}

export interface Workout {
    difficulty: string;
    id: string;
    title: string;
    description?: string;
    type: 'HIIT' | 'AEROBIC' | 'FLEXIBILITY' | 'STRENGTH' | 'CARDIO' | 'YOGA';
    duration: number;
    totalCalories: number;
    image?: string;
    requiredTier: 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';
    isPremium: boolean;
    createdAt: string;
    updatedAt: string;
    workoutExercises?: Array<{
        order: number;
        sets?: number;
        reps?: number;
        duration?: number;
        exercise: Exercise;
    }>;
}

export interface WorkoutFilters {
    type?: string;
    requiredTier?: string;
    isPremium?: boolean;
    durationMin?: number;
    durationMax?: number;
    search?: string;
}

export interface MembershipInfo {
    currentTier: 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';
    workoutAccess: {
        free: number;
        basic: number;
        premium: number;
        vip: number;
    };
    totalWorkouts: number;
    accessibleWorkouts: number;
}

export interface WorkoutContextType {
    state: {
        workouts: Workout[];
        trendingWorkouts: Workout[];
        todayWorkouts: Workout[];
        exercises: Exercise[];
        membershipInfo: MembershipInfo | null;
        isLoading: boolean;
        error: string | null;
    };
    actions: {
        getAllWorkouts: (filters?: WorkoutFilters) => Promise<Workout[]>;
        getWorkoutById: (id: string) => Promise<Workout>;
        getTrendingWorkouts: () => Promise<Workout[]>;
        getTodayWorkouts: () => Promise<Workout[]>;
        getExercises: () => Promise<Exercise[]>;
        getExercisesByTier: (tier: string) => Promise<Exercise[]>;
        getMembershipInfo: () => Promise<MembershipInfo>;
        refreshWorkouts: () => Promise<void>;
    };
}