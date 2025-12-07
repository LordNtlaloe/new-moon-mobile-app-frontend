// app/(client)/membership/plans/[id].tsx
import { Theme } from '@/constants/theme';
import useMembership from '@/context/membership-context/hook';
import useMembershipPlans from '@/context/membership-plan-context/hook';
import useUser from '@/context/user-context/hook';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');
const { colors, typography, fonts, spacing, borderRadius } = Theme;

export default function PlanDetailsScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { currentUser } = useUser();
    const { activeMembership, createMembership } = useMembership();
    const { getPlanById, plans, isLoading } = useMembershipPlans();

    const [plan, setPlan] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [selectedBillingCycle, setSelectedBillingCycle] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');

    const BILLING_CYCLES = [
        { id: 'monthly', name: 'Monthly', discount: 0 },
        { id: 'quarterly', name: 'Quarterly', discount: 10 },
        { id: 'yearly', name: 'Yearly', discount: 20 },
    ];

    useEffect(() => {
        loadPlan();
    }, [id]);

    const loadPlan = async () => {
        try {
            setLoading(true);
            // First try to get from existing plans
            const existingPlan = plans.find(p => p.id === id);
            if (existingPlan) {
                setPlan(existingPlan);
            } else {
                // Fetch from API
                const planData = await getPlanById(id as string);
                setPlan(planData);
            }
        } catch (error) {
            console.error('Failed to load plan:', error);
            Alert.alert('Error', 'Failed to load plan details');
        } finally {
            setLoading(false);
        }
    };

    const calculatePrice = (cycle: typeof BILLING_CYCLES[0]) => {
        if (!plan) return 0;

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

    const handleSubscribe = async () => {
        if (!plan) return;

        // Check if user already has this plan
        if (activeMembership?.tier === plan.tier) {
            Alert.alert(
                'Already Subscribed',
                `You already have an active ${plan.name} membership.`
            );
            return;
        }

        // For free tier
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
            const cycle = BILLING_CYCLES.find(c => c.id === selectedBillingCycle);

            if (!cycle) {
                throw new Error('Invalid billing cycle selected');
            }

            // Set end date based on billing cycle
            switch (cycle.id) {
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
                amount: calculatePrice(cycle),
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

    const getTierColor = (tier: string) => {
        switch (tier) {
            case 'VIP': return colors.red[300];
            case 'PREMIUM': return colors.red[400];
            case 'BASIC': return colors.red[500];
            case 'FREE': return colors.zinc[500];
            default: return colors.zinc[500];
        }
    };

    const renderFeature = (feature: any, index: number) => {
        const isString = typeof feature === 'string';
        const isObject = typeof feature === 'object' && feature !== null;

        if (isString) {
            return (
                <View key={index} style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.green[500]} />
                    <Text style={styles.featureText}>{feature}</Text>
                </View>
            );
        }

        if (isObject && feature.name) {
            return (
                <View key={index} style={styles.featureItem}>
                    <Ionicons name={feature.icon || "checkmark-circle"} size={20} color={colors.green[500]} />
                    <View style={styles.featureContent}>
                        <Text style={styles.featureName}>{feature.name}</Text>
                        {feature.description && (
                            <Text style={styles.featureDescription}>{feature.description}</Text>
                        )}
                    </View>
                </View>
            );
        }

        return null;
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.red[500]} />
                </View>
            </SafeAreaView>
        );
    }

    if (!plan) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <Ionicons name="card-outline" size={64} color={colors.zinc[400]} />
                    <Text style={styles.errorText}>Plan not found</Text>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const isCurrentPlan = activeMembership?.tier === plan.tier;
    const features = Array.isArray(plan.features) ? plan.features : [];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView}>
                {/* Header */}
                <View style={[styles.header, { backgroundColor: getTierColor(plan.tier) }]}>
                    <View style={styles.headerTop}>
                        <TouchableOpacity
                            style={styles.backButtonWhite}
                            onPress={() => router.back()}
                        >
                            <Ionicons name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        {isCurrentPlan && (
                            <View style={styles.currentPlanBadge}>
                                <Ionicons name="checkmark-circle" size={16} color="#fff" />
                                <Text style={styles.currentPlanText}>Current Plan</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.planHeaderContent}>
                        <Text style={styles.planTitle}>{plan.name}</Text>
                        <Text style={styles.planSubtitle}>
                            {plan.description || 'Perfect for your fitness journey'}
                        </Text>
                        <View style={styles.priceContainer}>
                            <Text style={styles.price}>
                                {plan.currency} {plan.monthlyPrice}
                            </Text>
                            <Text style={styles.pricePeriod}>/month</Text>
                        </View>
                    </View>
                </View>

                {/* Billing Cycle Selector */}
                <View style={styles.billingCycleSection}>
                    <Text style={styles.sectionTitle}>Billing Cycle</Text>
                    <View style={styles.billingCycleButtons}>
                        {BILLING_CYCLES.map((cycle) => {
                            const price = calculatePrice(cycle);
                            const isSelected = selectedBillingCycle === cycle.id;

                            return (
                                <TouchableOpacity
                                    key={cycle.id}
                                    style={[
                                        styles.billingCycleOption,
                                        isSelected && styles.billingCycleOptionSelected
                                    ]}
                                    onPress={() => setSelectedBillingCycle(cycle.id as any)}
                                >
                                    <View style={styles.billingCycleHeader}>
                                        <Text style={[
                                            styles.billingCycleName,
                                            isSelected && styles.billingCycleNameSelected
                                        ]}>
                                            {cycle.name}
                                        </Text>
                                        {cycle.discount > 0 && (
                                            <View style={styles.discountBadge}>
                                                <Text style={styles.discountText}>Save {cycle.discount}%</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={[
                                        styles.billingCyclePrice,
                                        isSelected && styles.billingCyclePriceSelected
                                    ]}>
                                        {plan.currency} {price}
                                    </Text>
                                    <Text style={styles.billingCyclePeriod}>
                                        /{cycle.id.replace('ly', '')}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Plan Features */}
                <View style={styles.featuresSection}>
                    <Text style={styles.sectionTitle}>What's Included</Text>
                    <View style={styles.featuresList}>
                        {features.length > 0 ? (
                            features.map(renderFeature)
                        ) : (
                            <>
                                <View style={styles.featureItem}>
                                    <Ionicons name="barbell" size={20} color={colors.green[500]} />
                                    <Text style={styles.featureText}>
                                        {plan.maxWorkouts || '50+'}+ workout library access
                                    </Text>
                                </View>
                                {plan.hasPersonalTraining && (
                                    <View style={styles.featureItem}>
                                        <Ionicons name="person" size={20} color={colors.green[500]} />
                                        <Text style={styles.featureText}>
                                            {plan.tier === 'VIP' ? 'Daily' : 'Weekly'} personal training sessions
                                        </Text>
                                    </View>
                                )}
                                {plan.hasNutritionPlan && (
                                    <View style={styles.featureItem}>
                                        <Ionicons name="nutrition" size={20} color={colors.green[500]} />
                                        <Text style={styles.featureText}>
                                            {plan.tier === 'VIP' ? 'Custom meal plans + coaching' : 'Custom nutrition plans'}
                                        </Text>
                                    </View>
                                )}
                                <View style={styles.featureItem}>
                                    <Ionicons name="videocam" size={20} color={colors.green[500]} />
                                    <Text style={styles.featureText}>
                                        {plan.maxVideos || 'Unlimited'} video tutorials
                                    </Text>
                                </View>
                                <View style={styles.featureItem}>
                                    <Ionicons name="stats-chart" size={20} color={colors.green[500]} />
                                    <Text style={styles.featureText}>
                                        Advanced progress analytics
                                    </Text>
                                </View>
                                <View style={styles.featureItem}>
                                    <Ionicons name="chatbubble" size={20} color={colors.green[500]} />
                                    <Text style={styles.featureText}>
                                        {plan.tier === 'VIP' ? '24/7 VIP support' : 'Priority email support'}
                                    </Text>
                                </View>
                            </>
                        )}
                    </View>
                </View>

                {/* Plan Details */}
                <View style={styles.detailsSection}>
                    <Text style={styles.sectionTitle}>Plan Details</Text>
                    <View style={styles.detailsGrid}>
                        <View style={styles.detailItem}>
                            <Ionicons name="calendar" size={20} color={colors.zinc[600]} />
                            <Text style={styles.detailLabel}>Billing</Text>
                            <Text style={styles.detailValue}>
                                {selectedBillingCycle.charAt(0).toUpperCase() + selectedBillingCycle.slice(1)}
                            </Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Ionicons name="refresh" size={20} color={colors.zinc[600]} />
                            <Text style={styles.detailLabel}>Auto-renew</Text>
                            <Text style={styles.detailValue}>Yes, cancel anytime</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Ionicons name="card" size={20} color={colors.zinc[600]} />
                            <Text style={styles.detailLabel}>Payment</Text>
                            <Text style={styles.detailValue}>Secure, encrypted</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Ionicons name="shield-checkmark" size={20} color={colors.zinc[600]} />
                            <Text style={styles.detailLabel}>Guarantee</Text>
                            <Text style={styles.detailValue}>30-day money back</Text>
                        </View>
                    </View>
                </View>

                {/* Limitations */}
                {plan.tier !== 'VIP' && (
                    <View style={styles.limitationsSection}>
                        <Text style={styles.sectionTitle}>Limitations</Text>
                        <View style={styles.limitationsList}>
                            {plan.tier === 'FREE' && (
                                <View style={styles.limitationItem}>
                                    <Ionicons name="close-circle" size={20} color={colors.red[500]} />
                                    <Text style={styles.limitationText}>
                                        Limited to {plan.maxWorkouts || 5} basic workouts
                                    </Text>
                                </View>
                            )}
                            {!plan.hasPersonalTraining && (
                                <View style={styles.limitationItem}>
                                    <Ionicons name="close-circle" size={20} color={colors.red[500]} />
                                    <Text style={styles.limitationText}>
                                        No personal training sessions
                                    </Text>
                                </View>
                            )}
                            {!plan.hasNutritionPlan && (
                                <View style={styles.limitationItem}>
                                    <Ionicons name="close-circle" size={20} color={colors.red[500]} />
                                    <Text style={styles.limitationText}>
                                        Basic nutrition guide only
                                    </Text>
                                </View>
                            )}
                            {plan.tier !== 'PREMIUM' && plan.tier !== 'VIP' && (
                                <View style={styles.limitationItem}>
                                    <Ionicons name="close-circle" size={20} color={colors.red[500]} />
                                    <Text style={styles.limitationText}>
                                        Limited video tutorials ({plan.maxVideos || 10})
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                )}

                {/* FAQ */}
                <View style={styles.faqSection}>
                    <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
                    <View style={styles.faqList}>
                        <View style={styles.faqItem}>
                            <Text style={styles.faqQuestion}>Can I cancel anytime?</Text>
                            <Text style={styles.faqAnswer}>
                                Yes, you can cancel your subscription at any time. Your access will continue until the end of your billing period.
                            </Text>
                        </View>
                        <View style={styles.faqItem}>
                            <Text style={styles.faqQuestion}>Is there a free trial?</Text>
                            <Text style={styles.faqAnswer}>
                                We offer a free plan with basic features. All paid plans come with a 30-day money-back guarantee.
                            </Text>
                        </View>
                        <View style={styles.faqItem}>
                            <Text style={styles.faqQuestion}>Can I change plans later?</Text>
                            <Text style={styles.faqAnswer}>
                                Yes, you can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing cycle.
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Bottom padding */}
                <View style={{ height: 120 }} />
            </ScrollView>

            {/* Subscribe Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.subscribeButton,
                        isCurrentPlan && styles.currentPlanButton
                    ]}
                    onPress={isCurrentPlan ? undefined : handleSubscribe}
                    disabled={processing || isCurrentPlan}
                >
                    {processing ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : isCurrentPlan ? (
                        <>
                            <Ionicons name="checkmark-circle" size={20} color="#fff" />
                            <Text style={styles.subscribeButtonText}>Current Plan</Text>
                        </>
                    ) : (
                        <>
                            <Text style={styles.subscribeButtonText}>
                                Subscribe Now - {plan.currency} {calculatePrice(BILLING_CYCLES.find(c => c.id === selectedBillingCycle)!)}
                            </Text>
                            <Ionicons name="arrow-forward" size={20} color="#fff" />
                        </>
                    )}
                </TouchableOpacity>

                <Text style={styles.securityNote}>
                    <Ionicons name="lock-closed" size={14} color={colors.green[500]} />
                    {' '}Secure payment • 30-day guarantee • Cancel anytime
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.zinc[50],
    },
    scrollView: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    errorText: {
        fontSize: typography.body1.fontSize,
        color: colors.zinc[600],
        marginTop: spacing.md,
        fontFamily: fonts.sans,
    },
    backButton: {
        backgroundColor: colors.red[500],
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.sm,
        marginTop: spacing.lg,
    },
    backButtonText: {
        color: '#fff',
        fontWeight: typography.captionBold.fontWeight,
        fontSize: typography.caption.fontSize,
        fontFamily: fonts.sans,
    },
    header: {
        paddingTop: 60,
        paddingBottom: spacing.xl,
        paddingHorizontal: spacing.lg,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    backButtonWhite: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    currentPlanBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.round,
        gap: spacing.xs,
    },
    currentPlanText: {
        fontSize: typography.small.fontSize,
        color: '#fff',
        fontWeight: typography.smallBold.fontWeight,
        fontFamily: fonts.sans,
    },
    planHeaderContent: {
        alignItems: 'center',
    },
    planTitle: {
        fontSize: 36,
        fontWeight: typography.headline1.fontWeight,
        color: '#fff',
        textAlign: 'center',
        marginBottom: spacing.sm,
        fontFamily: fonts.sans,
    },
    planSubtitle: {
        fontSize: typography.body1.fontSize,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        marginBottom: spacing.xl,
        fontFamily: fonts.sans,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    price: {
        fontSize: 48,
        fontWeight: typography.headline1.fontWeight,
        color: '#fff',
        fontFamily: fonts.sans,
    },
    pricePeriod: {
        fontSize: typography.body1.fontSize,
        color: 'rgba(255,255,255,0.9)',
        marginLeft: spacing.xs,
        fontFamily: fonts.sans,
    },
    billingCycleSection: {
        padding: spacing.lg,
        backgroundColor: '#fff',
        marginBottom: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.zinc[200],
    },
    sectionTitle: {
        fontSize: typography.headline5.fontSize,
        fontWeight: typography.headline5.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.lg,
        fontFamily: fonts.sans,
    },
    billingCycleButtons: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    billingCycleOption: {
        flex: 1,
        backgroundColor: colors.zinc[100],
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    billingCycleOptionSelected: {
        backgroundColor: colors.zinc[50],
        borderColor: colors.red[500],
    },
    billingCycleHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: spacing.sm,
    },
    billingCycleName: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: colors.zinc[600],
        fontFamily: fonts.sans,
    },
    billingCycleNameSelected: {
        color: colors.red[500],
    },
    discountBadge: {
        backgroundColor: colors.green[500],
        paddingHorizontal: spacing.xs,
        paddingVertical: 2,
        borderRadius: borderRadius.xs,
    },
    discountText: {
        fontSize: typography.small.fontSize,
        color: '#fff',
        fontWeight: typography.smallBold.fontWeight,
        fontFamily: fonts.sans,
    },
    billingCyclePrice: {
        fontSize: typography.headline5.fontSize,
        fontWeight: typography.headline5.fontWeight,
        color: colors.zinc[900],
        fontFamily: fonts.sans,
    },
    billingCyclePriceSelected: {
        color: colors.red[500],
    },
    billingCyclePeriod: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[600],
        marginTop: spacing.xs,
        fontFamily: fonts.sans,
    },
    featuresSection: {
        padding: spacing.lg,
        backgroundColor: '#fff',
        marginBottom: spacing.md,
    },
    featuresList: {
        gap: spacing.lg,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },
    featureContent: {
        flex: 1,
    },
    featureText: {
        fontSize: typography.body2.fontSize,
        color: colors.zinc[700],
        flex: 1,
        fontFamily: fonts.sans,
    },
    featureName: {
        fontSize: typography.body2.fontSize,
        fontWeight: typography.body2.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.xs,
        fontFamily: fonts.sans,
    },
    featureDescription: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[600],
        fontFamily: fonts.sans,
    },
    detailsSection: {
        padding: spacing.lg,
        backgroundColor: '#fff',
        marginBottom: spacing.md,
    },
    detailsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.lg,
    },
    detailItem: {
        width: '47%',
        alignItems: 'center',
        padding: spacing.md,
        backgroundColor: colors.zinc[50],
        borderRadius: borderRadius.lg,
    },
    detailLabel: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[600],
        marginTop: spacing.xs,
        fontFamily: fonts.sans,
    },
    detailValue: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: colors.zinc[900],
        marginTop: spacing.xs,
        textAlign: 'center',
        fontFamily: fonts.sans,
    },
    limitationsSection: {
        padding: spacing.lg,
        backgroundColor: '#fff',
        marginBottom: spacing.md,
    },
    limitationsList: {
        gap: spacing.md,
    },
    limitationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    limitationText: {
        fontSize: typography.body2.fontSize,
        color: colors.zinc[700],
        flex: 1,
        fontFamily: fonts.sans,
    },
    faqSection: {
        padding: spacing.lg,
        backgroundColor: '#fff',
        marginBottom: spacing.md,
    },
    faqList: {
        gap: spacing.lg,
    },
    faqItem: {
        backgroundColor: colors.zinc[50],
        padding: spacing.md,
        borderRadius: borderRadius.lg,
    },
    faqQuestion: {
        fontSize: typography.body2.fontSize,
        fontWeight: typography.body2.fontWeight,
        color: colors.zinc[900],
        marginBottom: spacing.sm,
        fontFamily: fonts.sans,
    },
    faqAnswer: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[700],
        lineHeight: 20,
        fontFamily: fonts.sans,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.lg,
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderTopWidth: 1,
        borderTopColor: colors.zinc[200],
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 10,
    },
    subscribeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.red[500],
        paddingVertical: spacing.lg,
        borderRadius: borderRadius.lg,
        gap: spacing.sm,
        shadowColor: colors.red[500],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    currentPlanButton: {
        backgroundColor: colors.green[500],
        shadowColor: colors.green[500],
    },
    subscribeButtonText: {
        fontSize: typography.body1.fontSize,
        fontWeight: typography.body1.fontWeight,
        color: '#fff',
        fontFamily: fonts.sans,
    },
    securityNote: {
        fontSize: typography.small.fontSize,
        color: colors.zinc[600],
        textAlign: 'center',
        marginTop: spacing.sm,
        fontFamily: fonts.sans,
    },
});