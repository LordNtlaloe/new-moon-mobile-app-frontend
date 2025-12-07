// app/(client)/index.tsx
import { Theme } from '@/constants/theme'; // Adjust import path
import useUser from '@/context/user-context/hook';
import useWorkout from '@/context/workout-context/hook';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
    Dimensions,
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.7;

// Extract theme values
const { colors, typography, fonts, spacing, borderRadius } = Theme;
const COLORS = colors.dark; // Using dark theme

export default function ClientDashboard() {
    const { currentUser } = useUser();
    const { state, actions } = useWorkout();
    const router = useRouter();

    const { trendingWorkouts, todayWorkouts, isLoading, membershipInfo } = state;

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        await Promise.all([
            actions.getTrendingWorkouts(),
            // actions.loadTodayWorkouts(),
            actions.getMembershipInfo()
        ]);
    };

    const onRefresh = () => {
        loadData();
    };

    const handleWorkoutPress = (workoutId: string) => {
        router.push(`/(client)/workouts/${workoutId}`);
    };

    // Show membership limitations for free users
    const showFreeTierLimitation = membershipInfo?.currentTier === 'FREE';

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isLoading}
                        onRefresh={onRefresh}
                        tintColor={COLORS.primary}
                    />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerContent}>
                        <View style={styles.headerTop}>
                            <Text style={styles.greeting}>Good Morning 🔥</Text>
                            <View style={styles.profileContainer}>
                                <Image
                                    source={{
                                        uri: currentUser?.avatar || "https://connectkaro.org/wp-content/uploads/2019/03/placeholder-profile-male-500x500.png"
                                    }}
                                    style={styles.avatar}
                                />
                            </View>
                        </View>
                        <Text style={styles.userName}>
                            {currentUser?.firstName} {currentUser?.lastName}
                        </Text>
                        {showFreeTierLimitation && (
                            <View style={styles.membershipBadge}>
                                <Ionicons name="star-outline" size={12} color="#fff" />
                                <Text style={styles.membershipText}>Free Tier</Text>
                                <Ionicons name="chevron-forward" size={12} color="#fff" style={{ marginLeft: 2 }} />
                            </View>
                        )}
                    </View>
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color={colors.zinc[400]} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search workouts..."
                        placeholderTextColor={colors.zinc[400]}
                    />
                </View>

                {/* Free Tier Notice */}
                {showFreeTierLimitation && (
                    <View style={styles.freeTierNotice}>
                        <Ionicons name="information-circle" size={16} color={colors.red[500]} />
                        <Text style={styles.freeTierText}>
                            Upgrade to access {membershipInfo?.workoutAccess.basic + membershipInfo?.workoutAccess.premium + membershipInfo?.workoutAccess.vip}+ more workouts
                        </Text>
                        <TouchableOpacity style={styles.upgradeButton}>
                            <Text style={styles.upgradeButtonText}>Upgrade</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Popular Workouts */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Popular Workouts</Text>
                    <TouchableOpacity>
                        <Text style={styles.seeAllText}>See All</Text>
                    </TouchableOpacity>
                </View>
                {trendingWorkouts.length > 0 ? (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.workoutsScroll}
                    >
                        {trendingWorkouts.map((workout) => (
                            <TouchableOpacity
                                key={workout.id}
                                style={styles.workoutCard}
                                activeOpacity={0.9}
                                onPress={() => handleWorkoutPress(workout.id)}
                            >
                                <Image
                                    source={{
                                        uri: workout.image
                                    }}
                                    style={styles.workoutImage}
                                />
                                <View style={styles.workoutOverlay} />
                                <View style={styles.workoutContent}>
                                    <View style={styles.workoutInfo}>
                                        <Text style={styles.workoutTitle}>{workout.title}</Text>
                                        <View style={styles.workoutStats}>
                                            <View style={styles.statBadge}>
                                                <Ionicons name="flame" size={12} color="#fff" />
                                                <Text style={styles.statText}>{workout.totalCalories} Kcal</Text>
                                            </View>
                                            <View style={styles.statBadge}>
                                                <Ionicons name="time" size={12} color="#fff" />
                                                <Text style={styles.statText}>{workout.duration} Min</Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={styles.playButton}>
                                        <Ionicons name="play" size={20} color="#fff" />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                ) : (
                    <View style={styles.emptyState}>
                        <Ionicons name="barbell-outline" size={48} color={colors.zinc[400]} />
                        <Text style={styles.noWorkoutsText}>No popular workouts available</Text>
                    </View>
                )}

                {/* Today Plan */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Today's Plan</Text>
                    <TouchableOpacity>
                        <Text style={styles.seeAllText}>View Schedule</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.todayPlanContainer}>
                    {todayWorkouts.length > 0 ? (
                        todayWorkouts.map((workout) => (
                            <TouchableOpacity
                                key={workout.id}
                                style={styles.planCard}
                                activeOpacity={0.9}
                                onPress={() => handleWorkoutPress(workout.id)}
                            >
                                <Image
                                    source={{
                                        uri: workout.image
                                    }}
                                    style={styles.planImage}
                                />
                                <View style={styles.planContent}>
                                    <View style={styles.planHeader}>
                                        <View style={styles.planInfo}>
                                            <Text style={styles.planName}>{workout.title}</Text>
                                            <Text style={styles.planDescription}>
                                                {workout.description || `${workout.duration}min workout`}
                                            </Text>
                                        </View>
                                        <View style={[
                                            styles.levelBadge,
                                            workout.requiredTier === 'FREE' ? styles.freeBadge :
                                                workout.requiredTier === 'PREMIUM' ? styles.premiumBadge :
                                                    styles.vipBadge
                                        ]}>
                                            <Text style={styles.levelText}>{workout.requiredTier}</Text>
                                        </View>
                                    </View>
                                    <View style={styles.progressContainer}>
                                        <View style={styles.progressBar}>
                                            <View
                                                style={[
                                                    styles.progressFill,
                                                    { width: `${workout.progress || 0}%` }
                                                ]}
                                            />
                                        </View>
                                        <Text style={styles.progressText}>{workout.progress || 0}% Complete</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <View style={styles.noWorkoutsContainer}>
                            <Ionicons name="calendar-outline" size={48} color={colors.zinc[400]} />
                            <Text style={styles.noWorkoutsText}>No workouts planned for today</Text>
                            <TouchableOpacity
                                style={styles.browseButton}
                                onPress={() => router.push('/(client)/workouts')}
                            >
                                <Text style={styles.browseButtonText}>Browse Workouts</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Membership Stats */}
                {membershipInfo && (
                    <View style={styles.membershipCard}>
                        <View style={styles.membershipHeader}>
                            <Text style={styles.membershipCardTitle}>Your Membership</Text>
                            <View style={[
                                styles.currentTierBadge,
                                membershipInfo.currentTier === 'FREE' ? styles.freeTierBadge :
                                    membershipInfo.currentTier === 'PREMIUM' ? styles.premiumTierBadge :
                                        styles.vipTierBadge
                            ]}>
                                <Text style={styles.currentTierText}>{membershipInfo.currentTier}</Text>
                            </View>
                        </View>
                        <View style={styles.membershipStats}>
                            <View style={styles.membershipStat}>
                                <Text style={[
                                    styles.membershipStatNumber,
                                    membershipInfo.currentTier === 'FREE' && styles.highlightedStat
                                ]}>
                                    {membershipInfo.workoutAccess.free}
                                </Text>
                                <Text style={styles.membershipStatLabel}>Free</Text>
                            </View>
                            <View style={styles.membershipStat}>
                                <Text style={[
                                    styles.membershipStatNumber,
                                    membershipInfo.currentTier === 'BASIC' && styles.highlightedStat
                                ]}>
                                    {membershipInfo.workoutAccess.basic}
                                </Text>
                                <Text style={styles.membershipStatLabel}>Basic</Text>
                            </View>
                            <View style={styles.membershipStat}>
                                <Text style={[
                                    styles.membershipStatNumber,
                                    membershipInfo.currentTier === 'PREMIUM' && styles.highlightedStat
                                ]}>
                                    {membershipInfo.workoutAccess.premium}
                                </Text>
                                <Text style={styles.membershipStatLabel}>Premium</Text>
                            </View>
                            <View style={styles.membershipStat}>
                                <Text style={[
                                    styles.membershipStatNumber,
                                    membershipInfo.currentTier === 'VIP' && styles.highlightedStat
                                ]}>
                                    {membershipInfo.workoutAccess.vip}
                                </Text>
                                <Text style={styles.membershipStatLabel}>VIP</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.manageMembershipButton}>
                            <Text style={styles.manageMembershipText}>Manage Membership</Text>
                            <Ionicons name="arrow-forward" size={16} color={colors.red[500]} />
                        </TouchableOpacity>
                    </View>
                )}

                {/* Bottom padding for floating nav */}
                <View style={{ height: 100 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.zinc[950],
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    header: {
        backgroundColor: colors.zinc[950],
        paddingHorizontal: spacing.lg,
        paddingTop: 60,
        paddingBottom: spacing.lg,
        borderBottomWidth: 1,
    },
    headerContent: {
        flex: 1,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    greeting: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: colors.red[500],
        letterSpacing: 0.5,
        fontFamily: fonts.sans,
    },
    profileContainer: {
        top: 70,
        width: 70,
        height: 70,
        borderRadius: borderRadius.round,
        borderColor: colors.red[500],
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatar: {
        width: 65,
        height: 65,
        justifyContent: 'center',
        alignItems: 'center',
        top: -5,
        borderRadius: 50,
    },
    userName: {
        fontSize: 28,
        fontWeight: typography.headline1.fontWeight,
        color: COLORS.text,
        marginBottom: spacing.sm,
        fontFamily: fonts.sans,
    },
    membershipBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.red[500],
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.round,
        alignSelf: 'flex-start',
        gap: spacing.xs,
    },
    membershipText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        color: '#fff',
        fontFamily: fonts.sans,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.zinc[900],
        marginHorizontal: spacing.lg,
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.zinc[700],
    },
    searchInput: {
        flex: 1,
        marginLeft: spacing.sm,
        fontSize: 15,
        color: COLORS.text,
        fontFamily: fonts.sans,
    },
    freeTierNotice: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.withOpacity(colors.red[500], 0.1),
        marginHorizontal: spacing.lg,
        marginBottom: spacing.lg,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.red[500],
        gap: spacing.sm,
    },
    freeTierText: {
        fontSize: typography.caption.fontSize,
        color: colors.red[400],
        flex: 1,
        fontWeight: '500',
        fontFamily: fonts.sans,
    },
    upgradeButton: {
        backgroundColor: colors.red[500],
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.sm,
    },
    upgradeButtonText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        color: '#fff',
        fontFamily: fonts.sans,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
        paddingHorizontal: spacing.lg,
    },
    sectionTitle: {
        fontSize: typography.headline3.fontSize,
        fontWeight: typography.headline3.fontWeight,
        color: COLORS.text,
        fontFamily: fonts.sans,
    },
    seeAllText: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: colors.red[500],
        fontFamily: fonts.sans,
    },
    workoutsScroll: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.sm,
    },
    workoutCard: {
        width: CARD_WIDTH,
        height: 200,
        marginRight: spacing.md,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: colors.zinc[900],
    },
    workoutImage: {
        width: '100%',
        height: '100%',
    },
    workoutOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    workoutContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    workoutInfo: {
        flex: 1,
    },
    workoutTitle: {
        fontSize: 18,
        fontWeight: typography.headline3.fontWeight,
        color: '#fff',
        marginBottom: spacing.sm,
        fontFamily: fonts.sans,
    },
    workoutStats: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    statBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.withOpacity(colors.red[500], 0.3),
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.md,
        gap: spacing.xs,
    },
    statText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        color: '#fff',
        fontFamily: fonts.sans,
    },
    playButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.round,
        backgroundColor: colors.red[500],
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: colors.red[500],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    todayPlanContainer: {
        paddingHorizontal: spacing.lg,
        marginTop: spacing.sm,
    },
    planCard: {
        flexDirection: 'row',
        backgroundColor: colors.zinc[900],
        borderRadius: borderRadius.lg,
        marginBottom: spacing.sm,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.zinc[700],
    },
    planImage: {
        width: 100,
        height: 100,
    },
    planContent: {
        flex: 1,
        padding: spacing.sm,
        justifyContent: 'space-between',
    },
    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.sm,
    },
    planInfo: {
        flex: 1,
    },
    planName: {
        fontSize: typography.body2.fontSize,
        fontWeight: typography.body2.fontWeight,
        color: COLORS.text,
        marginBottom: spacing.xs,
        fontFamily: fonts.sans,
    },
    planDescription: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[400],
        fontFamily: fonts.sans,
    },
    levelBadge: {
        paddingHorizontal: spacing.xs,
        paddingVertical: spacing.xs / 2,
        borderRadius: borderRadius.xs,
        marginLeft: spacing.sm,
    },
    freeBadge: {
        backgroundColor: colors.red[500],
    },
    premiumBadge: {
        backgroundColor: colors.red[400],
    },
    vipBadge: {
        backgroundColor: colors.red[300],
    },
    levelText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        color: '#fff',
        textTransform: 'uppercase',
        fontFamily: fonts.sans,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    progressBar: {
        flex: 1,
        height: 6,
        backgroundColor: colors.zinc[700],
        borderRadius: borderRadius.xs,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.red[500],
        borderRadius: borderRadius.xs,
    },
    progressText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        color: colors.zinc[400],
        minWidth: 80,
        fontFamily: fonts.sans,
    },
    emptyState: {
        alignItems: 'center',
        padding: spacing.xl,
        backgroundColor: colors.zinc[900],
        borderRadius: borderRadius.lg,
        marginHorizontal: spacing.lg,
        borderWidth: 1,
        borderColor: colors.zinc[700],
    },
    noWorkoutsContainer: {
        alignItems: 'center',
        padding: 40,
        backgroundColor: colors.zinc[900],
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.zinc[700],
    },
    noWorkoutsText: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[400],
        textAlign: 'center',
        marginTop: spacing.sm,
        fontFamily: fonts.sans,
    },
    browseButton: {
        backgroundColor: colors.red[500],
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.sm,
        marginTop: spacing.md,
    },
    browseButtonText: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: '#fff',
        fontFamily: fonts.sans,
    },
    membershipCard: {
        backgroundColor: colors.zinc[900],
        marginHorizontal: spacing.lg,
        marginTop: spacing.lg,
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.zinc[700],
    },
    membershipHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    membershipCardTitle: {
        fontSize: 18,
        fontWeight: typography.headline3.fontWeight,
        color: COLORS.text,
        fontFamily: fonts.sans,
    },
    currentTierBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.round,
    },
    freeTierBadge: {
        backgroundColor: colors.withOpacity(colors.red[500], 0.2),
        borderWidth: 1,
        borderColor: colors.red[500],
    },
    premiumTierBadge: {
        backgroundColor: colors.withOpacity(colors.red[400], 0.2),
        borderWidth: 1,
        borderColor: colors.red[400],
    },
    vipTierBadge: {
        backgroundColor: colors.withOpacity(colors.red[300], 0.2),
        borderWidth: 1,
        borderColor: colors.red[300],
    },
    currentTierText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        color: colors.red[500],
        fontFamily: fonts.sans,
    },
    membershipStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.lg,
    },
    membershipStat: {
        alignItems: 'center',
    },
    membershipStatNumber: {
        fontSize: 24,
        fontWeight: typography.headline2.fontWeight,
        color: colors.zinc[400],
        marginBottom: spacing.xs,
        fontFamily: fonts.sans,
    },
    highlightedStat: {
        color: colors.red[500],
    },
    membershipStatLabel: {
        fontSize: typography.small.fontSize,
        color: colors.zinc[400],
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        fontFamily: fonts.sans,
    },
    manageMembershipButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.withOpacity(colors.red[500], 0.1),
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.sm,
        borderWidth: 1,
        borderColor: colors.red[500],
        gap: spacing.sm,
    },
    manageMembershipText: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: colors.red[500],
        fontFamily: fonts.sans,
    },
});