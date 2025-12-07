// context/membership-plans-context/types.ts
export interface MembershipPlan {
    id: string;
    name: string;
    tier: 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';
    description?: string;
    monthlyPrice: number;
    quarterlyPrice?: number;
    yearlyPrice?: number;
    currency: string;
    features: string[] | Record<string, any>;
    maxWorkouts?: number;
    maxVideos?: number;
    hasPersonalTraining: boolean;
    hasNutritionPlan: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface PlanComparison {
    feature: string;
    free: boolean | string;
    basic: boolean | string;
    premium: boolean | string;
    vip: boolean | string;
}

export interface BillingCycle {
    id: 'monthly' | 'quarterly' | 'yearly';
    name: string;
    discount?: number;
    description?: string;
}

export interface MembershipPlansContextType {
    state: {
        plans: MembershipPlan[];
        selectedPlan: MembershipPlan | null;
        selectedBillingCycle: BillingCycle;
        isLoading: boolean;
        error: string | null;
        planComparison: PlanComparison[];
    };
    actions: {
        getPlans: () => Promise<MembershipPlan[]>;
        getPlanById: (id: string) => Promise<MembershipPlan>;
        selectPlan: (plan: MembershipPlan) => void;
        selectBillingCycle: (cycle: BillingCycle) => void;
        comparePlans: () => PlanComparison[];
        refreshPlans: () => Promise<void>;
    };
}