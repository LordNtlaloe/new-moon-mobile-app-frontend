// context/membership-plans-context/context.tsx
import React, { createContext, FC, ReactNode, useCallback, useState } from 'react';
import api from './api';
import { BillingCycle, MembershipPlan, MembershipPlansContextType, PlanComparison } from './types';

export const MembershipPlansContext = createContext<MembershipPlansContextType | undefined>(undefined);

const BILLING_CYCLES: BillingCycle[] = [
    { id: 'monthly', name: 'Monthly' },
    { id: 'quarterly', name: 'Quarterly', discount: 10, description: 'Save 10%' },
    { id: 'yearly', name: 'Yearly', discount: 20, description: 'Save 20%' },
];

const DEFAULT_PLAN_COMPARISON: PlanComparison[] = [
    { feature: 'Workout Access', free: '5 Basic', basic: '50+', premium: 'Unlimited', vip: 'Unlimited + Premium' },
    { feature: 'Personal Training', free: false, basic: false, premium: 'Weekly', vip: 'Daily' },
    { feature: 'Nutrition Plans', free: 'Basic Guide', basic: 'Weekly Plans', premium: 'Custom Plans', vip: 'Custom + Coaching' },
    { feature: 'Video Tutorials', free: 'Limited', basic: 'Basic', premium: 'Full Library', vip: 'Full + Exclusive' },
    { feature: 'Progress Analytics', free: 'Basic', basic: 'Advanced', premium: 'Premium', vip: 'Premium + AI Insights' },
    { feature: 'Priority Support', free: false, basic: 'Email', premium: 'Email + Chat', vip: '24/7 VIP Support' },
    { feature: 'Community Access', free: 'Basic', basic: 'Standard', premium: 'Premium', vip: 'VIP Exclusive' },
    { feature: 'Cancel Anytime', free: true, basic: true, premium: true, vip: true },
];

export const MembershipPlansProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [plans, setPlans] = useState<MembershipPlan[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
    const [selectedBillingCycle, setSelectedBillingCycle] = useState<BillingCycle>(BILLING_CYCLES[0]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [planComparison, setPlanComparison] = useState<PlanComparison[]>(DEFAULT_PLAN_COMPARISON);

    // Get all plans
    const getPlans = useCallback(async (): Promise<MembershipPlan[]> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('MembershipPlansContext: Getting all plans...');

            const response = await api.getPlans();

            console.log('MembershipPlansContext: Plans fetched:', response.plans.length);
            setPlans(response.plans);

            // Auto-select first active plan
            const firstActivePlan = response.plans.find(plan => plan.isActive);
            if (firstActivePlan && !selectedPlan) {
                setSelectedPlan(firstActivePlan);
            }

            return response.plans;
        } catch (err: any) {
            console.error('MembershipPlansContext: Get plans error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get plan by ID
    const getPlanById = useCallback(async (id: string): Promise<MembershipPlan> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('MembershipPlansContext: Getting plan by ID...', id);

            const response = await api.getPlanById(id);

            console.log('MembershipPlansContext: Plan fetched:', response.plan);
            setSelectedPlan(response.plan);
            return response.plan;
        } catch (err: any) {
            console.error('MembershipPlansContext: Get plan by ID error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Select plan
    const selectPlan = useCallback((plan: MembershipPlan) => {
        setSelectedPlan(plan);
    }, []);

    // Select billing cycle
    const selectBillingCycle = useCallback((cycle: BillingCycle) => {
        setSelectedBillingCycle(cycle);
    }, []);

    // Compare plans
    const comparePlans = useCallback((): PlanComparison[] => {
        // Generate comparison based on actual plan features
        if (plans.length === 0) return DEFAULT_PLAN_COMPARISON;

        const tierOrder = ['FREE', 'BASIC', 'PREMIUM', 'VIP'];
        const planMap = plans.reduce((acc, plan) => {
            acc[plan.tier] = plan;
            return acc;
        }, {} as Record<string, MembershipPlan>);

        // Create comparison from plan features
        const comparison: PlanComparison[] = [
            {
                feature: 'Monthly Price',
                free: planMap.FREE ? `${planMap.FREE.currency} ${planMap.FREE.monthlyPrice}` : 'Free',
                basic: planMap.BASIC ? `${planMap.BASIC.currency} ${planMap.BASIC.monthlyPrice}` : '-',
                premium: planMap.PREMIUM ? `${planMap.PREMIUM.currency} ${planMap.PREMIUM.monthlyPrice}` : '-',
                vip: planMap.VIP ? `${planMap.VIP.currency} ${planMap.VIP.monthlyPrice}` : '-',
            },
            {
                feature: 'Workout Access',
                free: planMap.FREE?.maxWorkouts ? `${planMap.FREE.maxWorkouts} workouts` : 'Limited',
                basic: planMap.BASIC?.maxWorkouts ? `${planMap.BASIC.maxWorkouts}+ workouts` : '50+ workouts',
                premium: 'Unlimited',
                vip: 'Unlimited + Premium',
            },
            {
                feature: 'Personal Training',
                free: planMap.FREE?.hasPersonalTraining || false,
                basic: planMap.BASIC?.hasPersonalTraining || false,
                premium: planMap.PREMIUM?.hasPersonalTraining ? 'Weekly' : false,
                vip: planMap.VIP?.hasPersonalTraining ? 'Daily' : false,
            },
            {
                feature: 'Nutrition Plans',
                free: planMap.FREE?.hasNutritionPlan ? 'Basic Guide' : false,
                basic: planMap.BASIC?.hasNutritionPlan ? 'Weekly Plans' : false,
                premium: planMap.PREMIUM?.hasNutritionPlan ? 'Custom Plans' : false,
                vip: planMap.VIP?.hasNutritionPlan ? 'Custom + Coaching' : false,
            },
            {
                feature: 'Video Tutorials',
                free: planMap.FREE?.maxVideos ? `${planMap.FREE.maxVideos} videos` : 'Limited',
                basic: planMap.BASIC?.maxVideos ? `${planMap.BASIC.maxVideos}+ videos` : 'Basic',
                premium: 'Full Library',
                vip: 'Full + Exclusive',
            },
            {
                feature: 'Priority Support',
                free: false,
                basic: 'Email',
                premium: 'Email + Chat',
                vip: '24/7 VIP Support',
            },
        ];

        setPlanComparison(comparison);
        return comparison;
    }, [plans]);

    // Refresh plans
    const refreshPlans = useCallback(async (): Promise<void> => {
        try {
            await getPlans();
            comparePlans();
        } catch (error) {
            console.error('Failed to refresh plans:', error);
        }
    }, [getPlans, comparePlans]);

    const contextValue: MembershipPlansContextType = {
        state: {
            plans,
            selectedPlan,
            selectedBillingCycle,
            isLoading,
            error,
            planComparison,
        },
        actions: {
            getPlans,
            getPlanById,
            selectPlan,
            selectBillingCycle,
            comparePlans,
            refreshPlans,
        },
    };

    return (
        <MembershipPlansContext.Provider value={contextValue}>
            {children}
        </MembershipPlansContext.Provider>
    );
};