// app/(client)/membership/plans/index.tsx
import { Theme } from '@/constants/theme';
import useMembership from '@/context/membership-context/hook';
import useMembershipPlans from '@/context/membership-plan-context/hook';
import useUser from '@/context/user-context/hook';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;
const { colors, typography, fonts, spacing, borderRadius } = Theme;

const BILLING_CYCLES = [
    { id: 'monthly', name: 'Monthly', discount: 0 },
    { id: 'quarterly', name: 'Quarterly', discount: 10 },
    { id: 'yearly', name: 'Yearly', discount: 20 },
];

type Tier = 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';

export default function MembershipPlansScreen() {
    const router = useRouter();
    const { currentUser } = useUser();
    const { activeMembership, createMembership } = useMembership();
    const {
        plans,
        selectedPlan,
        selectedBillingCycle,
        isLoading,
        getPlans,
        selectPlan,
        selectBillingCycle,
        comparePlans,
        refreshPlans
    } = useMembershipPlans();

    const [refreshing, setRefreshing] = useState(false);
    const [selectedCycle, setSelectedCycle] = useState(BILLING_CYCLES[0]);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            await getPlans();
        } catch (error) {
            console.error('Failed to load plans:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await refreshPlans();
        setRefreshing(false);
    };

    const handleSelectPlan = (plan: any) => {
        selectPlan(plan);
    };

    const handleSelectBillingCycle = (cycle: any) => {
        setSelectedCycle(cycle);
        selectBillingCycle(cycle);
    };

    const calculatePrice = (plan: any, cycle: any) => {
        const basePrice = plan.monthlyPrice;
        switch (cycle.id) {
            case 'monthly':
                return basePrice;
            case 'quarterly':
                return Math.round(basePrice * 3 * (1 - cycle.discount / 100));
            case 'yearly':
                return Math.round(basePrice * 12 * (1 - cycle.discount / 100));
            default:
                return basePrice;
        }
    };

    const handleSubscribe = async (plan: any) => {
        // Check if user already has this plan
        if (activeMembership?.tier === plan.tier) {
            Alert.alert(
                'Already Subscribed',
                `You already have an active ${plan.name} membership.`
            );
            return;
        }

        // For free tier, just navigate back
        if (plan.tier === 'FREE') {
            Alert.alert(
                'Free Plan',
                'You are already on the Free plan. Upgrade to access premium features.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Browse Plans', style: 'default' }
                ]
            );
            return;
        }

        try {
            setProcessing(true);

            const startDate = new Date();
            const endDate = new Date();

            // Set end date based on billing cycle
            switch (selectedCycle.id) {
                case 'monthly':
                    endDate.setMonth(endDate.getMonth() + 1);
                    break;
                case 'quarterly':
                    endDate.setMonth(endDate.getMonth() + 3);
                    break;
                case 'yearly':
                    endDate.setFullYear(endDate.getFullYear() + 1);
                    break;
            }

            const membershipData = {
                tier: plan.tier,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                amount: calculatePrice(plan, selectedCycle),
                currency: plan.currency || 'LSL',
                autoRenew: true
            };

            const newMembership = await createMembership(membershipData);

            Alert.alert(
                'Success! 🎉',
                `You have successfully subscribed to ${plan.name} plan.`,
                [
                    {
                        text: 'Continue',
                        onPress: () => {
                            router.replace('/(client)/profile/membership');
                        }
                    }
                ]
            );
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to subscribe. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    const handleViewDetails = (planId: string) => {
        router.push({
            pathname: '/(client)/profile/mebership-plan/[id]', // Fixed typo
            params: { id: planId }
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

    const renderPlanCard = (plan: any, index: number) => {
        const isSelected = selectedPlan?.id === plan.id;
        const isCurrentPlan = activeMembership?.tier === plan.tier;
        const price = calculatePrice(plan, selectedCycle);
        const isPopular = plan.tier === 'PREMIUM';

        return (
            <TouchableOpacity
                key={plan.id}
                style={[
                    styles.planCard,
                    isSelected && styles.planCardSelected,
                    isCurrentPlan && styles.currentPlanCard
                ]}
                onPress={() => handleSelectPlan(plan)}
                activeOpacity={0.9}
            >
                {isPopular && (
                    <View style={styles.popularBadge}>
                        <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
                    </View>
                )}

                <View style={[styles.planHeader, { backgroundColor: getTierColor(plan.tier) }]}>
                    <View style={styles.planHeaderContent}>
                        <Text style={styles.planName}>{plan.name}</Text>
                        <Text style={styles.planDescription}>
                            {plan.description || 'Perfect for your fitness journey'}
                        </Text>
                    </View>
                    {isCurrentPlan && (
                        <View style={styles.currentPlanIndicator}>
                            <Ionicons name="checkmark-circle" size={20} color="#fff" />
                        </View>
                    )}
                </View>

                <View style={styles.planContent}>
                    <View style={styles.priceContainer}>
                        <Text style={styles.price}>
                            {plan.currency} {price}
                        </Text>
                        <Text style={styles.billingPeriod}>
                            /{selectedCycle.id}
                        </Text>
                        {selectedCycle.discount > 0 && (
                            <View style={styles.discountBadge}>
                                <Text style={styles.discountText}>Save {selectedCycle.discount}%</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.featuresContainer}>
                        {plan.features && Array.isArray(plan.features) ? (
                            plan.features.slice(0, 4).map((feature: string, idx: number) => (
                                <View key={idx} style={styles.featureItem}>
                                    <Ionicons name="checkmark-circle" size={18} color={colors.green[500]} />
                                    <Text style={styles.featureText}>{feature}</Text>
                                </View>
                            ))
                        ) : (
                            <>
                                <View style={styles.featureItem}>
                                    <Ionicons name="checkmark-circle" size={18} color={colors.green[500]} />
                                    <Text style={styles.featureText}>
                                        {plan.maxWorkouts || '50+'}+ workouts
                                    </Text>
                                </View>
                                <View style={styles.featureItem}>
                                    <Ionicons name="checkmark-circle" size={18} color={colors.green[500]} />
                                    <Text style={styles.featureText}>
                                        {plan.hasPersonalTraining ? 'Personal training included' : 'Self-guided workouts'}
                                    </Text>
                                </View>
                                <View style={styles.featureItem}>
                                    <Ionicons name="checkmark-circle" size={18} color={colors.green[500]} />
                                    <Text style={styles.featureText}>
                                        {plan.hasNutritionPlan ? 'Custom nutrition plans' : 'Basic nutrition guide'}
                                    </Text>
                                </View>
                            </>
                        )}
                    </View>

                    <View style={styles.planActions}>
                        {isCurrentPlan ? (
                            <TouchableOpacity
                                style={[styles.actionButton, styles.currentPlanButton]}
                                disabled
                            >
                                <Ionicons name="checkmark-circle" size={20} color={colors.zinc[600]} />
                                <Text style={styles.currentPlanButtonText}>Current Plan</Text>
                            </TouchableOpacity>
                        ) : (
                            <>
                                <TouchableOpacity
                                    style={styles.viewDetailsButton}
                                    onPress={() => handleViewDetails(plan.id)}
                                >
                                    <Text style={styles.viewDetailsText}>View Details</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.subscribeButton,
                                        plan.tier === 'FREE' && styles.freePlanButton
                                    ]}
                                    onPress={() => handleSubscribe(plan)}
                                    disabled={processing}
                                >
                                    {processing && selectedPlan?.id === plan.id ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text style={styles.subscribeButtonText}>
                                            {plan.tier === 'FREE' ? 'Continue Free' : 'Subscribe Now'}
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.topBackground}>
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
                        <Text style={styles.headerTitle}>Choose Your Plan</Text>
                        <View style={{ width: 40 }} />
                    </View>

                    {/* Billing Cycle Selector */}
                    <View style={styles.billingCycleContainer}>
                        <Text style={styles.billingCycleLabel}>Billing Cycle</Text>
                        <View style={styles.billingCycleButtons}>
                            {BILLING_CYCLES.map((cycle) => (
                                <TouchableOpacity
                                    key={cycle.id}
                                    style={[
                                        styles.billingCycleButton,
                                        selectedCycle.id === cycle.id && styles.billingCycleButtonActive
                                    ]}
                                    onPress={() => handleSelectBillingCycle(cycle)}
                                >
                                    <Text style={[
                                        styles.billingCycleButtonText,
                                        selectedCycle.id === cycle.id && styles.billingCycleButtonTextActive
                                    ]}>
                                        {cycle.name}
                                    </Text>
                                    {cycle.discount > 0 && (
                                        <View style={styles.cycleDiscountBadge}>
                                            <Text style={styles.cycleDiscountText}>
                                                Save {cycle.discount}%
                                            </Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {isLoading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={colors.red[500]} />
                        </View>
                    ) : (
                        <View style={styles.content}>
                            {/* Plan Comparison Summary */}
                            <View style={styles.comparisonCard}>
                                <Text style={styles.comparisonTitle}>Plan Comparison</Text>
                                <View style={styles.comparisonGrid}>
                                    <View style={styles.comparisonRow}>
                                        <Text style={styles.comparisonFeature}>Workout Access</Text>
                                        <View style={styles.comparisonTiers}>
                                            <Text style={styles.comparisonTierText}>5 Basic</Text>
                                            <Text style={styles.comparisonTierText}>50+</Text>
                                            <Text style={styles.comparisonTierText}>Unlimited</Text>
                                            <Text style={styles.comparisonTierText}>Unlimited+</Text>
                                        </View>
                                    </View>
                                    <View style={styles.comparisonRow}>
                                        <Text style={styles.comparisonFeature}>Personal Training</Text>
                                        <View style={styles.comparisonTiers}>
                                            <Ionicons name="close" size={16} color={colors.red[500]} />
                                            <Ionicons name="close" size={16} color={colors.red[500]} />
                                            <Text style={styles.comparisonTierText}>Weekly</Text>
                                            <Text style={styles.comparisonTierText}>Daily</Text>
                                        </View>
                                    </View>
                                    <View style={styles.comparisonRow}>
                                        <Text style={styles.comparisonFeature}>Nutrition Plans</Text>
                                        <View style={styles.comparisonTiers}>
                                            <Text style={styles.comparisonTierText}>Basic</Text>
                                            <Text style={styles.comparisonTierText}>Weekly</Text>
                                            <Text style={styles.comparisonTierText}>Custom</Text>
                                            <Text style={styles.comparisonTierText}>Custom+</Text>
                                        </View>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    style={styles.viewFullComparison}
                                    // onPress={() => router.push('/(client)/membership/plans/comparison')}
                                >
                                    <Text style={styles.viewFullComparisonText}>View Full Comparison</Text>
                                    <Ionicons name="chevron-forward" size={16} color={colors.red[500]} />
                                </TouchableOpacity>
                            </View>

                            {/* Plans List */}
                            <View style={styles.plansContainer}>
                                {plans
                                    .filter((plan: { isActive: any; }) => plan.isActive)
                                    .sort((a: { tier: string | number; }, b: { tier: string | number; }) => {
                                        const order: Record<Tier, number> = { FREE: 0, BASIC: 1, PREMIUM: 2, VIP: 3 };
                                        return (order[a.tier as Tier] || 0) - (order[b.tier as Tier] || 0);
                                    })
                                    .map((plan: any, index: number) => renderPlanCard(plan, index))}
                            </View>

                            {/* Features Comparison */}
                            <View style={styles.featuresComparison}>
                                <Text style={styles.featuresTitle}>All Plans Include</Text>
                                <View style={styles.commonFeatures}>
                                    <View style={styles.commonFeatureItem}>
                                        <Ionicons name="checkmark-circle" size={20} color={colors.green[500]} />
                                        <Text style={styles.commonFeatureText}>Access to basic workouts</Text>
                                    </View>
                                    <View style={styles.commonFeatureItem}>
                                        <Ionicons name="checkmark-circle" size={20} color={colors.green[500]} />
                                        <Text style={styles.commonFeatureText}>Progress tracking</Text>
                                    </View>
                                    <View style={styles.commonFeatureItem}>
                                        <Ionicons name="checkmark-circle" size={20} color={colors.green[500]} />
                                        <Text style={styles.commonFeatureText}>Community support</Text>
                                    </View>
                                    <View style={styles.commonFeatureItem}>
                                        <Ionicons name="checkmark-circle" size={20} color={colors.green[500]} />
                                        <Text style={styles.commonFeatureText}>Cancel anytime</Text>
                                    </View>
                                </View>
                            </View>

                            {/* Security & Guarantee */}
                            <View style={styles.securitySection}>
                                <View style={styles.securityItem}>
                                    <Ionicons name="shield-checkmark" size={24} color={colors.green[500]} />
                                    <View style={styles.securityContent}>
                                        <Text style={styles.securityTitle}>Secure Payment</Text>
                                        <Text style={styles.securityText}>
                                            Your payment information is encrypted and secure
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.securityItem}>
                                    <Ionicons name="refresh-circle" size={24} color={colors.blue[500]} />
                                    <View style={styles.securityContent}>
                                        <Text style={styles.securityTitle}>30-Day Money Back</Text>
                                        <Text style={styles.securityText}>
                                            Not satisfied? Get a full refund within 30 days
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.securityItem}>
                                    <Ionicons name="card" size={24} color={colors.purple[500]} />
                                    <View style={styles.securityContent}>
                                        <Text style={styles.securityTitle}>No Hidden Fees</Text>
                                        <Text style={styles.securityText}>
                                            Cancel anytime, no cancellation fees
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Bottom padding */}
                    <View style={{ height: 100 }} />
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.zinc[50],
    },
    topBackground: {
        flex: 1,
        backgroundColor: '#B8FF5C',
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
    billingCycleContainer: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
    },
    billingCycleLabel: {
        fontSize: typography.headline5.fontSize,
        fontWeight: typography.headline5.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.md,
        fontFamily: fonts.sans,
    },
    billingCycleButtons: {
        flexDirection: 'row',
        backgroundColor: colors.zinc[100],
        borderRadius: borderRadius.lg,
        padding: spacing.xs,
    },
    billingCycleButton: {
        flex: 1,
        paddingVertical: spacing.md,
        alignItems: 'center',
        borderRadius: borderRadius.md,
        position: 'relative',
    },
    billingCycleButtonActive: {
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    billingCycleButtonText: {
        fontSize: typography.body2.fontSize,
        fontWeight: typography.body2.fontWeight,
        color: colors.zinc[600],
        fontFamily: fonts.sans,
    },
    billingCycleButtonTextActive: {
        color: colors.zinc[900],
        fontWeight: typography.body2.fontWeight,
    },
    cycleDiscountBadge: {
        position: 'absolute',
        top: -8,
        right: 8,
        backgroundColor: colors.red[500],
        paddingHorizontal: spacing.xs,
        paddingVertical: 2,
        borderRadius: borderRadius.xs,
    },
    cycleDiscountText: {
        fontSize: typography.small.fontSize,
        color: '#fff',
        fontWeight: typography.smallBold.fontWeight,
        fontFamily: fonts.sans,
    },
    loadingContainer: {
        padding: spacing.xl * 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        paddingHorizontal: spacing.lg,
        paddingBottom: 100,
    },
    comparisonCard: {
        backgroundColor: '#fff',
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        marginBottom: spacing.xl,
        borderWidth: 1,
        borderColor: colors.zinc[200],
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    comparisonTitle: {
        fontSize: typography.headline5.fontSize,
        fontWeight: typography.headline5.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.lg,
        fontFamily: fonts.sans,
    },
    comparisonGrid: {
        gap: spacing.md,
    },
    comparisonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    comparisonFeature: {
        fontSize: typography.body2.fontSize,
        color: colors.zinc[700],
        flex: 1,
        fontFamily: fonts.sans,
    },
    comparisonTiers: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        flex: 2,
        gap: spacing.sm,
    },
    comparisonTierText: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[600],
        textAlign: 'center',
        flex: 1,
        fontFamily: fonts.sans,
    },
    viewFullComparison: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: spacing.lg,
        paddingTop: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.zinc[100],
    },
    viewFullComparisonText: {
        fontSize: typography.caption.fontSize,
        color: colors.red[500],
        fontWeight: typography.captionBold.fontWeight,
        marginRight: spacing.xs,
        fontFamily: fonts.sans,
    },
    plansContainer: {
        gap: spacing.lg,
        marginBottom: spacing.xl,
    },
    planCard: {
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: 'transparent',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
        position: 'relative',
    },
    planCardSelected: {
        borderColor: colors.red[500],
        shadowColor: colors.red[500],
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    currentPlanCard: {
        borderColor: colors.green[500],
    },
    popularBadge: {
        position: 'absolute',
        top: spacing.md,
        right: spacing.md,
        backgroundColor: colors.amber[500],
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.round,
        zIndex: 10,
        transform: [{ rotate: '15deg' }],
    },
    popularBadgeText: {
        fontSize: typography.small.fontSize,
        color: '#000',
        fontWeight: typography.smallBold.fontWeight,
        fontFamily: fonts.sans,
    },
    planHeader: {
        padding: spacing.xl,
    },
    planHeaderContent: {
        flex: 1,
    },
    planName: {
        fontSize: 28,
        fontWeight: typography.headline1.fontWeight,
        color: '#fff',
        marginBottom: spacing.xs,
        fontFamily: fonts.sans,
    },
    planDescription: {
        fontSize: typography.body2.fontSize,
        color: 'rgba(255,255,255,0.9)',
        fontFamily: fonts.sans,
    },
    currentPlanIndicator: {
        position: 'absolute',
        top: spacing.xl,
        right: spacing.xl,
    },
    planContent: {
        padding: spacing.xl,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: spacing.lg,
    },
    price: {
        fontSize: 40,
        fontWeight: typography.headline1.fontWeight,
        color: colors.zinc[900],
        fontFamily: fonts.sans,
    },
    billingPeriod: {
        fontSize: typography.body1.fontSize,
        color: colors.zinc[600],
        marginLeft: spacing.xs,
        fontFamily: fonts.sans,
    },
    discountBadge: {
        backgroundColor: colors.green[500],
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        marginLeft: spacing.md,
    },
    discountText: {
        fontSize: typography.small.fontSize,
        color: '#fff',
        fontWeight: typography.smallBold.fontWeight,
        fontFamily: fonts.sans,
    },
    featuresContainer: {
        gap: spacing.md,
        marginBottom: spacing.xl,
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
    planActions: {
        gap: spacing.sm,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.lg,
        borderRadius: borderRadius.lg,
        gap: spacing.sm,
    },
    currentPlanButton: {
        backgroundColor: colors.zinc[100],
        borderWidth: 1,
        borderColor: colors.zinc[300],
    },
    currentPlanButtonText: {
        fontSize: typography.body2.fontSize,
        fontWeight: typography.body2.fontWeight,
        color: colors.zinc[600],
        fontFamily: fonts.sans,
    },
    viewDetailsButton: {
        paddingVertical: spacing.md,
        alignItems: 'center',
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.red[500],
    },
    viewDetailsText: {
        fontSize: typography.body2.fontSize,
        fontWeight: typography.body2.fontWeight,
        color: colors.red[500],
        fontFamily: fonts.sans,
    },
    subscribeButton: {
        backgroundColor: colors.red[500],
        paddingVertical: spacing.lg,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
        shadowColor: colors.red[500],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    freePlanButton: {
        backgroundColor: colors.zinc[600],
        shadowColor: colors.zinc[600],
    },
    subscribeButtonText: {
        fontSize: typography.body1.fontSize,
        fontWeight: typography.body1.fontWeight,
        color: '#fff',
        fontFamily: fonts.sans,
    },
    featuresComparison: {
        backgroundColor: '#fff',
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        marginBottom: spacing.xl,
        borderWidth: 1,
        borderColor: colors.zinc[200],
    },
    featuresTitle: {
        fontSize: typography.headline5.fontSize,
        fontWeight: typography.headline5.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.lg,
        fontFamily: fonts.sans,
    },
    commonFeatures: {
        gap: spacing.md,
    },
    commonFeatureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    commonFeatureText: {
        fontSize: typography.body2.fontSize,
        color: colors.zinc[700],
        flex: 1,
        fontFamily: fonts.sans,
    },
    securitySection: {
        gap: spacing.lg,
        marginBottom: spacing.xl,
    },
    securityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    securityContent: {
        flex: 1,
    },
    securityTitle: {
        fontSize: typography.body2.fontSize,
        fontWeight: typography.body2.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.xs,
        fontFamily: fonts.sans,
    },
    securityText: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[600],
        fontFamily: fonts.sans,
    },
});