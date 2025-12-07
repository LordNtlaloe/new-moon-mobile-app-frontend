// app/(client)/workouts.tsx
import useUser from '@/context/user-context/hook';
import useWorkout from '@/context/workout-context/hook';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

type WorkoutType = 'HIIT' | 'AEROBIC' | 'FLEXIBILITY' | 'STRENGTH' | 'CARDIO' | 'YOGA';

export default function WorkoutsScreen() {
    const { currentUser } = useUser();
    const { 
        state: {
            workouts,
            trendingWorkouts,
            todayWorkouts,
            membershipInfo,
            isLoading,
            error
        },
        actions: {
            getAllWorkouts,
            getTrendingWorkouts,
            getMembershipInfo,
            refreshWorkouts
        }
    } = useWorkout();
    
    const router = useRouter();

    const [selectedType, setSelectedType] = useState<WorkoutType>('HIIT');
    const [filteredWorkouts, setFilteredWorkouts] = useState(workouts);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (selectedType) {
            filterWorkoutsByType(selectedType);
        }
    }, [selectedType, workouts]);

    const loadData = async () => {
        await Promise.all([
            getTrendingWorkouts(),
            getAllWorkouts(),
            getMembershipInfo()
        ]);
    };

    const filterWorkoutsByType = (type: WorkoutType) => {
        const filtered = workouts.filter(workout => 
            workout.workoutType === type || 
            workout.category === type ||
            workout.tags?.includes(type.toLowerCase())
        );
        setFilteredWorkouts(filtered);
    };

    const onRefresh = async () => {
        await refreshWorkouts();
    };

    const handleWorkoutPress = (workoutId: string) => {
        router.push(`/(client)/workouts/${workoutId}`);
    };

    const workoutTypes: { type: WorkoutType; name: string; icon: string; color: string }[] = [
        { type: 'HIIT', name: 'HIIT', icon: 'flash', color: '#EF4444' },
        { type: 'AEROBIC', name: 'Aerobic', icon: 'fitness', color: '#3B82F6' },
        { type: 'FLEXIBILITY', name: 'Flexibility', icon: 'body', color: '#8B5CF6' },
        { type: 'STRENGTH', name: 'Strength', icon: 'barbell', color: '#F59E0B' },
        { type: 'CARDIO', name: 'Cardio', icon: 'heart', color: '#10B981' },
        { type: 'YOGA', name: 'Yoga', icon: 'leaf', color: '#EC4899' },
    ];

    // Use todayWorkouts or filteredWorkouts for different sections
    const displayWorkouts = filteredWorkouts.length > 0 ? filteredWorkouts : workouts;

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#1F2937', '#111827']}
                style={styles.gradient}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={isLoading}
                            onRefresh={onRefresh}
                            tintColor="#fff"
                        />
                    }
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.greeting}>Hello, {currentUser?.firstName}</Text>
                            <Text style={styles.subtitle}>Stay Fit & Healthy</Text>
                        </View>
                        <TouchableOpacity style={styles.settingsButton}>
                            <Ionicons name="settings-outline" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Workout Type Filters */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.typesScroll}
                    >
                        {workoutTypes.map((item) => (
                            <TouchableOpacity
                                key={item.type}
                                style={[
                                    styles.typeButton,
                                    selectedType === item.type && styles.typeButtonActive
                                ]}
                                onPress={() => setSelectedType(item.type)}
                            >
                                <Ionicons
                                    name={item.icon as any}
                                    size={20}
                                    color={selectedType === item.type ? '#000' : item.color}
                                />
                                <Text style={[
                                    styles.typeButtonText,
                                    selectedType === item.type && styles.typeButtonTextActive
                                ]}>
                                    {item.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* Trending Workouts */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Trending Workouts 🔥</Text>

                        {trendingWorkouts.length > 0 ? (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.trendingScroll}
                            >
                                {trendingWorkouts.map((workout) => (
                                    <TouchableOpacity
                                        key={workout.id}
                                        style={styles.trendingCard}
                                        activeOpacity={0.8}
                                        onPress={() => handleWorkoutPress(workout.id)}
                                    >
                                        <Image
                                            source={{
                                                uri: workout.image || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600'
                                            }}
                                            style={styles.trendingImage}
                                        />
                                        <LinearGradient
                                            colors={['transparent', 'rgba(0,0,0,0.9)']}
                                            style={styles.trendingGradient}
                                        >
                                            <BlurView intensity={20} tint="dark" style={styles.glassCard}>
                                                <View style={styles.trendingInfo}>
                                                    <Text style={styles.trendingTitle}>
                                                        {workout.title}
                                                    </Text>
                                                    <View style={styles.trendingStats}>
                                                        <View style={styles.statItem}>
                                                            <Ionicons name="time-outline" size={14} color="#B8FF5C" />
                                                            <Text style={styles.statText}>
                                                                {workout.duration || 30} mins
                                                            </Text>
                                                        </View>
                                                        <View style={styles.statItem}>
                                                            <Ionicons name="flame-outline" size={14} color="#B8FF5C" />
                                                            <Text style={styles.statText}>
                                                                {workout.totalCalories || 300} cal
                                                            </Text>
                                                        </View>
                                                    </View>
                                                </View>
                                            </BlurView>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        ) : (
                            <Text style={styles.noWorkoutsText}>No trending workouts available</Text>
                        )}
                    </View>

                    {/* Today's Workouts */}
                    {todayWorkouts.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Today's Workouts 📅</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.trendingScroll}
                            >
                                {todayWorkouts.map((workout) => (
                                    <TouchableOpacity
                                        key={workout.id}
                                        style={styles.trendingCard}
                                        activeOpacity={0.8}
                                        onPress={() => handleWorkoutPress(workout.id)}
                                    >
                                        <Image
                                            source={{
                                                uri: workout.image || 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600'
                                            }}
                                            style={styles.trendingImage}
                                        />
                                        <LinearGradient
                                            colors={['transparent', 'rgba(0,0,0,0.9)']}
                                            style={styles.trendingGradient}
                                        >
                                            <BlurView intensity={20} tint="dark" style={styles.glassCard}>
                                                <View style={styles.trendingInfo}>
                                                    <Text style={styles.trendingTitle}>
                                                        {workout.title}
                                                    </Text>
                                                    <View style={styles.trendingStats}>
                                                        <View style={styles.statItem}>
                                                            <Ionicons name="time-outline" size={14} color="#B8FF5C" />
                                                            <Text style={styles.statText}>
                                                                {workout.duration || 30} mins
                                                            </Text>
                                                        </View>
                                                        <View style={styles.statItem}>
                                                            <Ionicons name="flame-outline" size={14} color="#B8FF5C" />
                                                            <Text style={styles.statText}>
                                                                {workout.totalCalories || 300} cal
                                                            </Text>
                                                        </View>
                                                    </View>
                                                </View>
                                            </BlurView>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}

                    {/* Workout Types Grid */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            {selectedType} Workouts ({filteredWorkouts.length})
                        </Text>

                        <View style={styles.workoutsGrid}>
                            {displayWorkouts.map((workout) => (
                                <TouchableOpacity
                                    key={workout.id}
                                    style={styles.workoutCard}
                                    activeOpacity={0.8}
                                    onPress={() => handleWorkoutPress(workout.id)}
                                >
                                    <Image
                                        source={{
                                            uri: workout.image || 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=300'
                                        }}
                                        style={styles.workoutImage}
                                    />
                                    <LinearGradient
                                        colors={['transparent', 'rgba(0,0,0,0.8)']}
                                        style={styles.workoutGradient}
                                    >
                                        <View style={styles.workoutInfo}>
                                            <Text style={styles.workoutName}>{workout.title}</Text>
                                            <View style={styles.workoutMeta}>
                                                <Text style={styles.workoutDuration}>
                                                    {workout.duration || 30} min
                                                </Text>
                                                <Text style={styles.workoutCalories}>
                                                    {workout.totalCalories || 300} cal
                                                </Text>
                                            </View>
                                        </View>
                                        {(workout.requiredTier && workout.requiredTier !== 'FREE') && (
                                            <View style={styles.premiumBadge}>
                                                <Ionicons name="star" size={12} color="#000" />
                                            </View>
                                        )}
                                    </LinearGradient>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {displayWorkouts.length === 0 && (
                            <View style={styles.noWorkoutsContainer}>
                                <Ionicons name="barbell-outline" size={48} color="#6B7280" />
                                <Text style={styles.noWorkoutsText}>No workouts found</Text>
                                <Text style={styles.noWorkoutsSubtext}>
                                    Try selecting a different workout type
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Membership Upgrade Prompt */}
                    {membershipInfo?.currentTier === 'FREE' && (
                        <View style={styles.upgradeCard}>
                            <LinearGradient
                                colors={['#B8FF5C', '#10B981']}
                                style={styles.upgradeGradient}
                            >
                                <Text style={styles.upgradeTitle}>Unlock Premium Workouts</Text>
                                <Text style={styles.upgradeText}>
                                    Upgrade to access more workouts and features
                                </Text>
                                <TouchableOpacity 
                                    style={styles.upgradeButton}
                                    onPress={() => router.push('/(client)/profile/mebership-plan')}
                                >
                                    <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
                                </TouchableOpacity>
                            </LinearGradient>
                        </View>
                    )}

                    {/* Error Message */}
                    {error && (
                        <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    {/* Bottom padding */}
                    <View style={{ height: 100 }} />
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1F2937' },
    gradient: { flex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { paddingBottom: 100 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 20,
    },
    greeting: { fontSize: 14, color: '#9CA3AF', marginBottom: 4 },
    subtitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    settingsButton: {
        width: 40, height: 40, borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center', alignItems: 'center',
    },
    typesScroll: { paddingHorizontal: 24, gap: 12, marginBottom: 24 },
    typeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        gap: 8,
    },
    typeButtonActive: {
        backgroundColor: '#B8FF5C',
    },
    typeButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    typeButtonTextActive: {
        color: '#000',
    },
    section: { marginBottom: 24 },
    sectionTitle: {
        fontSize: 18, fontWeight: 'bold', color: '#fff',
        marginBottom: 16, paddingHorizontal: 24,
    },
    trendingScroll: { paddingHorizontal: 24, gap: 16 },
    trendingCard: {
        width: width * 0.7,
        height: 200,
        borderRadius: 20,
        overflow: 'hidden',
    },
    trendingImage: { width: '100%', height: '100%' },
    trendingGradient: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        height: '100%',
        justifyContent: 'flex-end',
    },
    glassCard: {
        overflow: 'hidden',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    trendingInfo: { padding: 16 },
    trendingTitle: {
        fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 8,
    },
    trendingStats: { flexDirection: 'row', gap: 16 },
    statItem: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
    },
    statText: { fontSize: 12, color: '#fff', fontWeight: '500' },
    workoutsGrid: {
        paddingHorizontal: 24,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    workoutCard: {
        width: (width - 60) / 2,
        height: 160,
        borderRadius: 16,
        overflow: 'hidden',
    },
    workoutImage: { width: '100%', height: '100%' },
    workoutGradient: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        height: '100%',
        justifyContent: 'flex-end',
        padding: 12,
    },
    workoutInfo: { flex: 1 },
    workoutName: {
        fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 4,
    },
    workoutMeta: { flexDirection: 'row', gap: 8 },
    workoutDuration: { fontSize: 12, color: '#B8FF5C' },
    workoutCalories: { fontSize: 12, color: '#B8FF5C' },
    premiumBadge: {
        position: 'absolute',
        top: 12, right: 12,
        width: 24, height: 24,
        borderRadius: 12,
        backgroundColor: '#B8FF5C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noWorkoutsContainer: {
        alignItems: 'center',
        padding: 40,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 16,
        marginHorizontal: 24,
    },
    noWorkoutsText: {
        fontSize: 16, color: '#fff', marginTop: 12, textAlign: 'center',
    },
    noWorkoutsSubtext: {
        fontSize: 14, color: '#9CA3AF', marginTop: 4, textAlign: 'center',
    },
    upgradeCard: {
        marginHorizontal: 24,
        marginTop: 16,
        borderRadius: 20,
        overflow: 'hidden',
    },
    upgradeGradient: {
        padding: 24,
        alignItems: 'center',
    },
    upgradeTitle: {
        fontSize: 20, fontWeight: 'bold', color: '#000', marginBottom: 8,
    },
    upgradeText: {
        fontSize: 14, color: '#000', textAlign: 'center', marginBottom: 16,
        opacity: 0.8,
    },
    upgradeButton: {
        backgroundColor: '#000',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 25,
    },
    upgradeButtonText: {
        color: '#B8FF5C', fontSize: 16, fontWeight: 'bold',
    },
    errorContainer: {
        marginHorizontal: 24,
        padding: 16,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    errorText: {
        color: '#EF4444',
        fontSize: 14,
        textAlign: 'center',
    },
});