// app/(client)/index.tsx
import useUser from '@/context/user-context/hook';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    Image,
    TextInput,
    Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.7;

export default function ClientDashboard() {
    const { currentUser, logout } = useUser();
    const router = useRouter();

    const workouts = [
        {
            id: 1,
            title: 'Lower Body Training',
            image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400',
            calories: 500,
            duration: 50,
        },
        {
            id: 2,
            title: 'Hand Training',
            image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400',
            calories: 400,
            duration: 40,
        },
    ];

    const todayPlan = [
        {
            id: 1,
            name: 'Push Up',
            description: '100 Push up a day',
            image: 'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=200',
            progress: 45,
            level: 'Intermediate',
        },
        {
            id: 2,
            name: 'Sit Up',
            description: '20 Sit up a day',
            image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200',
            progress: 75,
            level: 'Beginner',
        },
        {
            id: 3,
            name: 'Knee Push Up',
            description: '30 Knee push up a day',
            image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=200',
            progress: 0,
            level: 'Beginner',
        },
    ];

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#B8FF5C', '#F5F5F5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.3 }}
                style={styles.gradientBackground}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.greeting}>Good Morning 🔥</Text>
                            <Text style={styles.userName}>
                                {currentUser?.firstName} {currentUser?.lastName}
                            </Text>
                        </View>
                    </View>

                    {/* Search Bar */}
                    <View style={styles.searchContainer}>
                        <Ionicons name="search" size={20} color="#9CA3AF" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search"
                            placeholderTextColor="#9CA3AF"
                        />
                    </View>

                    {/* Popular Workouts */}
                    <Text style={styles.sectionTitle}>Popular Workouts</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.workoutsScroll}
                    >
                        {workouts.map((workout) => (
                            <TouchableOpacity
                                key={workout.id}
                                style={styles.workoutCard}
                                activeOpacity={0.9}
                            >
                                <Image
                                    source={{ uri: workout.image }}
                                    style={styles.workoutImage}
                                />
                                <LinearGradient
                                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                                    style={styles.workoutGradient}
                                >
                                    <View style={styles.workoutInfo}>
                                        <Text style={styles.workoutTitle}>{workout.title}</Text>
                                        <View style={styles.workoutStats}>
                                            <View style={styles.statBadge}>
                                                <Ionicons name="flame" size={12} color="#fff" />
                                                <Text style={styles.statText}>{workout.calories} Kcal</Text>
                                            </View>
                                            <View style={styles.statBadge}>
                                                <Ionicons name="time" size={12} color="#fff" />
                                                <Text style={styles.statText}>{workout.duration} Min</Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={styles.playButton}>
                                        <Ionicons name="play" size={20} color="#000" />
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* Today Plan */}
                    <Text style={styles.sectionTitle}>Today Plan</Text>
                    <View style={styles.todayPlanContainer}>
                        {todayPlan.map((exercise) => (
                            <TouchableOpacity
                                key={exercise.id}
                                style={styles.planCard}
                                activeOpacity={0.9}
                            >
                                <Image
                                    source={{ uri: exercise.image }}
                                    style={styles.planImage}
                                />
                                <View style={styles.planContent}>
                                    <View style={styles.planHeader}>
                                        <View style={styles.planInfo}>
                                            <Text style={styles.planName}>{exercise.name}</Text>
                                            <Text style={styles.planDescription}>
                                                {exercise.description}
                                            </Text>
                                        </View>
                                        <View style={styles.levelBadge}>
                                            <Text style={styles.levelText}>{exercise.level}</Text>
                                        </View>
                                    </View>
                                    <View style={styles.progressBar}>
                                        <View
                                            style={[
                                                styles.progressFill,
                                                { width: `${exercise.progress}%` }
                                            ]}
                                        />
                                        <Text style={styles.progressText}>{exercise.progress}%</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Bottom padding for floating nav */}
                    <View style={{ height: 100 }} />
                </ScrollView>
            </LinearGradient>

            {/* Floating Bottom Navigation */}
            <View style={styles.bottomNavContainer}>
                <View style={styles.bottomNav}>
                    <TouchableOpacity style={styles.navItemActive}>
                        <View style={styles.activeNavBackground}>
                            <Ionicons name="home" size={24} color="#000" />
                            <Text style={styles.navLabelActive}>Home</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.navItem}>
                        <Ionicons name="flash" size={24} color="#6B7280" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.navItem}>
                        <Ionicons name="bar-chart" size={24} color="#6B7280" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.navItem}>
                        <Ionicons name="person" size={24} color="#6B7280" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    gradientBackground: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    greeting: {
        fontSize: 16,
        color: '#374151',
        marginBottom: 4,
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        marginHorizontal: 24,
        marginBottom: 24,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        boxShadow: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        marginLeft: 12,
        fontSize: 15,
        color: '#000',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 16,
        paddingHorizontal: 24,
    },
    workoutsScroll: {
        paddingHorizontal: 24,
        paddingBottom: 8,
    },
    workoutCard: {
        width: CARD_WIDTH,
        height: 180,
        marginRight: 16,
        borderRadius: 20,
        overflow: 'hidden',
    },
    workoutImage: {
        width: '100%',
        height: '100%',
    },
    workoutGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '100%',
        justifyContent: 'space-between',
        padding: 16,
    },
    workoutInfo: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    workoutTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    workoutStats: {
        flexDirection: 'row',
        gap: 8,
    },
    statBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        gap: 4,
    },
    statText: {
        fontSize: 12,
        color: '#fff',
        fontWeight: '600',
    },
    playButton: {
        position: 'absolute',
        bottom: 16,
        right: 16,
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#B8FF5C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    todayPlanContainer: {
        paddingHorizontal: 24,
        marginTop: 8,
    },
    planCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 12,
        overflow: 'hidden',
        boxShadow: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    planImage: {
        width: 100,
        height: 100,
        borderRadius: 16,
    },
    planContent: {
        flex: 1,
        padding: 12,
        justifyContent: 'space-between',
    },
    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    planInfo: {
        flex: 1,
    },
    planName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 4,
    },
    planDescription: {
        fontSize: 13,
        color: '#6B7280',
    },
    levelBadge: {
        backgroundColor: '#000',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    levelText: {
        fontSize: 11,
        color: '#fff',
        fontWeight: '600',
    },
    progressBar: {
        height: 24,
        backgroundColor: '#E5E7EB',
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    progressFill: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        backgroundColor: '#B8FF5C',
        borderRadius: 12,
    },
    progressText: {
        position: 'absolute',
        right: 12,
        top: 0,
        bottom: 0,
        fontSize: 12,
        fontWeight: '600',
        color: '#000',
        textAlignVertical: 'center',
        lineHeight: 24,
    },
    bottomNavContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    bottomNav: {
        flexDirection: 'row',
        backgroundColor: '#1F2937',
        borderRadius: 30,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'space-around',
        boxShadow: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    navItem: {
        padding: 12,
        borderRadius: 20,
    },
    navItemActive: {
        borderRadius: 25,
    },
    activeNavBackground: {
        flexDirection: 'row',
        backgroundColor: '#B8FF5C',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        alignItems: 'center',
        gap: 8,
    },
    navLabelActive: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000',
    },
});