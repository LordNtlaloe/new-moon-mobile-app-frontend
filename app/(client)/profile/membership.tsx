// app/(client)/membership/index.tsx
import { Theme } from '@/constants/theme';
import useMembership from '@/context/membership-context/hook';
import useUser from '@/context/user-context/hook';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { colors, typography, fonts, spacing, borderRadius } = Theme;

export default function ClientMembershipScreen() {
    const router = useRouter();
    const { currentUser } = useUser();
    const {
        memberships,
        activeMembership,
        membershipPlans,
        isLoading,
        getMyMemberships,
        getActiveMembership,
        cancelMembership,
        getMembershipPlans,
        refreshMemberships
    } = useMembership();

    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            await Promise.all([
                getMyMemberships(),
                getActiveMembership(),
                getMembershipPlans()
            ]);
        } catch (error) {
            console.error('Failed to load membership data:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await refreshMemberships();
        setRefreshing(false);
    };

    const handleCancelMembership = async (membershipId: string) => {
        Alert.alert(
            'Cancel Membership',
            'Are you sure you want to cancel this membership? This action cannot be undone.',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await cancelMembership(membershipId);
                            Alert.alert('Success', 'Membership cancelled successfully');
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to cancel membership');
                        }
                    }
                }
            ]
        );
    };

    const handleUpgrade = () => {
        router.push('/(client)/profile/mebership-plan');
    };

    const handleViewPlanDetails = (planId: string) => {
        router.push({
            pathname: '/(client)/profile/mebership-plan/[id]',
            params: { id: planId }
        });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getTierColor = (tier: string) => {
        switch (tier) {
            case 'VIP': return colors.red[300];
            case 'PREMIUM': return colors.red[400];
            case 'BASIC': return colors.red[500];
            case 'FREE': return colors.zinc[500];
            default: return colors.zinc[500];
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE': return colors.green[500];
            case 'PENDING': return colors.amber[500];
            case 'CANCELLED': return colors.red[500];
            case 'EXPIRED': return colors.zinc[500];
            default: return colors.zinc[500];
        }
    };

    const getDaysLeft = (endDate: string) => {
        const end = new Date(endDate).getTime();
        const now = new Date().getTime();
        const days = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
        return days > 0 ? days : 0;
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#B8FF5C', '#F5F5F5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.3 }}
                style={styles.gradient}
            >
                <ScrollView
                    style={styles.scrollView}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => router.back()}
                        >
                            <Ionicons name="arrow-back" size={24} color={colors.zinc[900]} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>My Membership</Text>
                        <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
                            <Ionicons name="add-circle-outline" size={24} color={colors.red[500]} />
                        </TouchableOpacity>
                    </View>

                    {isLoading && !refreshing ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={colors.red[500]} />
                        </View>
                    ) : (
                        <View style={styles.content}>
                            {/* Active Membership Card */}
                            {activeMembership && (
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Current Plan</Text>
                                    <View style={[styles.membershipCard, styles.activeCard]}>
                                        <View style={styles.cardHeader}>
                                            <View style={[
                                                styles.tierBadge,
                                                { backgroundColor: getTierColor(activeMembership.tier) }
                                            ]}>
                                                <Text style={styles.tierText}>{activeMembership.tier}</Text>
                                            </View>
                                            <View style={[
                                                styles.statusBadge,
                                                { backgroundColor: getStatusColor(activeMembership.status) + '20' }
                                            ]}>
                                                <Text style={[
                                                    styles.statusText,
                                                    { color: getStatusColor(activeMembership.status) }
                                                ]}>
                                                    {activeMembership.status}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.cardContent}>
                                            <View style={styles.infoRow}>
                                                <Ionicons name="calendar-outline" size={16} color={colors.zinc[500]} />
                                                <Text style={styles.infoLabel}>Start Date:</Text>
                                                <Text style={styles.infoValue}>
                                                    {formatDate(activeMembership.startDate)}
                                                </Text>
                                            </View>
                                            <View style={styles.infoRow}>
                                                <Ionicons name="calendar-outline" size={16} color={colors.zinc[500]} />
                                                <Text style={styles.infoLabel}>End Date:</Text>
                                                <Text style={styles.infoValue}>
                                                    {formatDate(activeMembership.endDate)}
                                                </Text>
                                            </View>
                                            <View style={styles.infoRow}>
                                                <Ionicons name="cash-outline" size={16} color={colors.zinc[500]} />
                                                <Text style={styles.infoLabel}>Amount:</Text>
                                                <Text style={styles.infoValue}>
                                                    {activeMembership.currency} {activeMembership.amount.toFixed(2)}
                                                </Text>
                                            </View>
                                            {activeMembership.autoRenew && (
                                                <View style={styles.autoRenewRow}>
                                                    <Ionicons name="refresh-outline" size={16} color={colors.green[500]} />
                                                    <Text style={styles.autoRenewText}>Auto-renewal enabled</Text>
                                                </View>
                                            )}
                                        </View>

                                        <View style={styles.cardFooter}>
                                            <View style={styles.daysLeftContainer}>
                                                <Ionicons name="time-outline" size={16} color={colors.amber[500]} />
                                                <Text style={styles.daysLeftText}>
                                                    {getDaysLeft(activeMembership.endDate)} days left
                                                </Text>
                                            </View>
                                            <TouchableOpacity
                                                style={styles.cancelButton}
                                                onPress={() => handleCancelMembership(activeMembership.id)}
                                            >
                                                <Text style={styles.cancelButtonText}>Cancel</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            )}

                            {/* Available Plans */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Available Plans</Text>
                                {membershipPlans.length > 0 ? (
                                    membershipPlans
                                        .filter(plan => plan.isActive)
                                        .map((plan) => (
                                            <TouchableOpacity
                                                key={plan.id}
                                                style={styles.planCard}
                                                onPress={() => handleViewPlanDetails(plan.id)}
                                            >
                                                <View style={styles.planHeader}>
                                                    <View style={styles.planTitleContainer}>
                                                        <Text style={styles.planName}>{plan.name}</Text>
                                                        <Text style={styles.planDescription}>{plan.description}</Text>
                                                    </View>
                                                    <View style={[
                                                        styles.planTierBadge,
                                                        { backgroundColor: getTierColor(plan.tier) }
                                                    ]}>
                                                        <Text style={styles.planTierText}>{plan.tier}</Text>
                                                    </View>
                                                </View>

                                                <View style={styles.planContent}>
                                                    <View style={styles.planPriceRow}>
                                                        <View style={styles.planPrice}>
                                                            <Text style={styles.planAmount}>{plan.currency} {plan.monthlyPrice}</Text>
                                                            <Text style={styles.planPeriod}>/month</Text>
                                                        </View>
                                                        {plan.quarterlyPrice && (
                                                            <View style={styles.planPrice}>
                                                                <Text style={styles.planAmount}>{plan.currency} {plan.quarterlyPrice}</Text>
                                                                <Text style={styles.planPeriod}>/quarter</Text>
                                                            </View>
                                                        )}
                                                        {plan.yearlyPrice && (
                                                            <View style={styles.planPrice}>
                                                                <Text style={styles.planAmount}>{plan.currency} {plan.yearlyPrice}</Text>
                                                                <Text style={styles.planPeriod}>/year</Text>
                                                            </View>
                                                        )}
                                                    </View>

                                                    <View style={styles.planFeatures}>
                                                        {plan.features?.slice(0, 3).map((feature: string, index: number) => (
                                                            <View key={index} style={styles.featureItem}>
                                                                <Ionicons name="checkmark-circle" size={16} color={colors.green[500]} />
                                                                <Text style={styles.featureText}>{feature}</Text>
                                                            </View>
                                                        ))}
                                                    </View>

                                                    <TouchableOpacity
                                                        style={[
                                                            styles.planActionButton,
                                                            activeMembership?.tier === plan.tier && styles.currentPlanButton
                                                        ]}
                                                        onPress={() => handleViewPlanDetails(plan.id)}
                                                    >
                                                        <Text style={[
                                                            styles.planActionText,
                                                            activeMembership?.tier === plan.tier && styles.currentPlanText
                                                        ]}>
                                                            {activeMembership?.tier === plan.tier ? 'Current Plan' : 'View Details'}
                                                        </Text>
                                                        <Ionicons
                                                            name="chevron-forward"
                                                            size={16}
                                                            color={activeMembership?.tier === plan.tier ? colors.zinc[500] : colors.red[500]}
                                                        />
                                                    </TouchableOpacity>
                                                </View>
                                            </TouchableOpacity>
                                        ))
                                ) : (
                                    <View style={styles.emptyState}>
                                        <Ionicons name="card-outline" size={48} color={colors.zinc[400]} />
                                        <Text style={styles.emptyStateText}>No membership plans available</Text>
                                    </View>
                                )}
                            </View>

                            {/* Membership History */}
                            {memberships.length > 0 && (
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Membership History</Text>
                                    {memberships.map((membership) => (
                                        <View key={membership.id} style={styles.historyCard}>
                                            <View style={styles.historyHeader}>
                                                <View style={styles.historyTier}>
                                                    <View style={[
                                                        styles.tierDot,
                                                        { backgroundColor: getTierColor(membership.tier) }
                                                    ]} />
                                                    <Text style={styles.historyTierText}>{membership.tier}</Text>
                                                </View>
                                                <View style={[
                                                    styles.historyStatus,
                                                    { backgroundColor: getStatusColor(membership.status) + '20' }
                                                ]}>
                                                    <Text style={[
                                                        styles.historyStatusText,
                                                        { color: getStatusColor(membership.status) }
                                                    ]}>
                                                        {membership.status}
                                                    </Text>
                                                </View>
                                            </View>

                                            <View style={styles.historyContent}>
                                                <View style={styles.historyRow}>
                                                    <Text style={styles.historyLabel}>Period:</Text>
                                                    <Text style={styles.historyValue}>
                                                        {formatDate(membership.startDate)} - {formatDate(membership.endDate)}
                                                    </Text>
                                                </View>
                                                <View style={styles.historyRow}>
                                                    <Text style={styles.historyLabel}>Amount:</Text>
                                                    <Text style={styles.historyValue}>
                                                        {membership.currency} {membership.amount.toFixed(2)}
                                                    </Text>
                                                </View>
                                                <Text style={styles.historyDate}>
                                                    Created on {formatDate(membership.createdAt)}
                                                </Text>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            )}

                            {/* Upgrade CTA for Free Users */}
                            {(!activeMembership || activeMembership.tier === 'FREE') && (
                                <TouchableOpacity style={styles.upgradeCTACard} onPress={handleUpgrade}>
                                    <LinearGradient
                                        colors={[colors.red[500], colors.red[600]]}
                                        style={styles.upgradeGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <Ionicons name="diamond-outline" size={32} color="#fff" />
                                        <View style={styles.upgradeContent}>
                                            <Text style={styles.upgradeTitle}>Upgrade Your Membership</Text>
                                            <Text style={styles.upgradeDescription}>
                                                Unlock premium workouts, nutrition plans, and exclusive features
                                            </Text>
                                        </View>
                                        <Ionicons name="arrow-forward" size={24} color="#fff" />
                                    </LinearGradient>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </ScrollView>
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.zinc[50],
    },
    gradient: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingTop: 60,
        paddingBottom: spacing.lg,
        backgroundColor: 'transparent',
    },
    backButton: {
        padding: spacing.xs,
    },
    headerTitle: {
        fontSize: typography.headline3.fontSize,
        fontWeight: typography.headline3.fontWeight,
        color: colors.zinc[900],
        fontFamily: fonts.sans,
    },
    upgradeButton: {
        padding: spacing.xs,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 400,
    },
    content: {
        paddingHorizontal: spacing.lg,
        paddingBottom: 100,
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.headline3.fontSize,
        fontWeight: typography.headline3.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.md,
        fontFamily: fonts.sans,
    },
    membershipCard: {
        backgroundColor: '#fff',
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.zinc[200],
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    activeCard: {
        borderColor: colors.red[500],
        borderWidth: 2,
        shadowColor: colors.red[500],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    tierBadge: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.round,
    },
    tierText: {
        color: '#fff',
        fontWeight: typography.smallBold.fontWeight,
        fontSize: typography.small.fontSize,
        fontFamily: fonts.sans,
        textTransform: 'uppercase',
    },
    statusBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.round,
    },
    statusText: {
        fontWeight: typography.smallBold.fontWeight,
        fontSize: typography.small.fontSize,
        fontFamily: fonts.sans,
    },
    cardContent: {
        gap: spacing.sm,
        marginBottom: spacing.lg,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    infoLabel: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[600],
        width: 80,
        fontFamily: fonts.sans,
    },
    infoValue: {
        fontSize: typography.body2.fontSize,
        color: colors.zinc[900],
        fontWeight: typography.body2.fontWeight,
        flex: 1,
        fontFamily: fonts.sans,
    },
    autoRenewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.withOpacity(colors.green[500], 0.1),
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        alignSelf: 'flex-start',
        marginTop: spacing.xs,
    },
    autoRenewText: {
        fontSize: typography.small.fontSize,
        color: colors.green[600],
        fontWeight: typography.smallBold.fontWeight,
        fontFamily: fonts.sans,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.zinc[100],
    },
    daysLeftContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    daysLeftText: {
        fontSize: typography.caption.fontSize,
        color: colors.amber[600],
        fontWeight: typography.captionBold.fontWeight,
        fontFamily: fonts.sans,
    },
    cancelButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.sm,
        borderWidth: 1,
        borderColor: colors.red[500],
    },
    cancelButtonText: {
        color: colors.red[500],
        fontWeight: typography.captionBold.fontWeight,
        fontSize: typography.caption.fontSize,
        fontFamily: fonts.sans,
    },
    planCard: {
        backgroundColor: '#fff',
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.zinc[200],
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.lg,
    },
    planTitleContainer: {
        flex: 1,
    },
    planName: {
        fontSize: typography.headline5.fontSize,
        fontWeight: typography.headline5.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.xs,
        fontFamily: fonts.sans,
    },
    planDescription: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[600],
        fontFamily: fonts.sans,
    },
    planTierBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        marginLeft: spacing.sm,
    },
    planTierText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        color: '#fff',
        textTransform: 'uppercase',
        fontFamily: fonts.sans,
    },
    planContent: {
        gap: spacing.lg,
    },
    planPriceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },
    planPrice: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: colors.zinc[50],
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.zinc[200],
    },
    planAmount: {
        fontSize: typography.headline5.fontSize,
        fontWeight: typography.headline5.fontWeight,
        color: colors.zinc[900],
        fontFamily: fonts.sans,
    },
    planPeriod: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[600],
        marginTop: spacing.xs / 2,
        fontFamily: fonts.sans,
    },
    planFeatures: {
        gap: spacing.sm,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    featureText: {
        fontSize: typography.body2.fontSize,
        color: colors.zinc[700],
        flex: 1,
        fontFamily: fonts.sans,
    },
    planActionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        backgroundColor: colors.withOpacity(colors.red[500], 0.1),
        borderRadius: borderRadius.sm,
        borderWidth: 1,
        borderColor: colors.red[500],
    },
    currentPlanButton: {
        backgroundColor: colors.zinc[100],
        borderColor: colors.zinc[300],
    },
    planActionText: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: colors.red[500],
        fontFamily: fonts.sans,
    },
    currentPlanText: {
        color: colors.zinc[600],
    },
    emptyState: {
        alignItems: 'center',
        padding: spacing.xl,
        backgroundColor: colors.zinc[100],
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.zinc[200],
    },
    emptyStateText: {
        fontSize: typography.body2.fontSize,
        color: colors.zinc[600],
        textAlign: 'center',
        marginTop: spacing.sm,
        fontFamily: fonts.sans,
    },
    historyCard: {
        backgroundColor: colors.zinc[50],
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        marginBottom: spacing.sm,
        borderWidth: 1,
        borderColor: colors.zinc[200],
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    historyTier: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    tierDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    historyTierText: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: colors.zinc[900],
        fontFamily: fonts.sans,
    },
    historyStatus: {
        paddingHorizontal: spacing.xs,
        paddingVertical: spacing.xs / 2,
        borderRadius: borderRadius.xs,
    },
    historyStatusText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        fontFamily: fonts.sans,
    },
    historyContent: {
        gap: spacing.xs,
    },
    historyRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    historyLabel: {
        fontSize: typography.small.fontSize,
        color: colors.zinc[600],
        fontFamily: fonts.sans,
    },
    historyValue: {
        fontSize: typography.small.fontSize,
        color: colors.zinc[900],
        fontWeight: typography.smallBold.fontWeight,
        fontFamily: fonts.sans,
    },
    historyDate: {
        fontSize: typography.small.fontSize,
        color: colors.zinc[500],
        marginTop: spacing.xs,
        fontFamily: fonts.sans,
    },
    upgradeCTACard: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginTop: spacing.lg,
        marginBottom: spacing.xl,
    },
    upgradeGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.lg,
        gap: spacing.md,
    },
    upgradeContent: {
        flex: 1,
    },
    upgradeTitle: {
        fontSize: typography.headline5.fontSize,
        fontWeight: typography.headline5.fontWeight,
        color: '#fff',
        marginBottom: spacing.xs,
        fontFamily: fonts.sans,
    },
    upgradeDescription: {
        fontSize: typography.caption.fontSize,
        color: '#fff',
        opacity: 0.9,
        fontFamily: fonts.sans,
    },
});