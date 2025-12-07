// context/membership-context/types.ts
export interface Membership {
    id: string;
    userId: string;
    tier: 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';
    status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'PENDING';
    startDate: string;
    endDate: string;
    autoRenew: boolean;
    amount: number;
    currency: string;
    createdAt: string;
    updatedAt: string;
}

export interface MembershipPlan {
    id: string;
    name: string;
    tier: 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';
    description?: string;
    monthlyPrice: number;
    quarterlyPrice?: number;
    yearlyPrice?: number;
    currency: string;
    features: any;
    maxWorkouts?: number;
    maxVideos?: number;
    hasPersonalTraining: boolean;
    hasNutritionPlan: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateMembershipData {
    tier: 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';
    startDate: string;
    endDate: string;
    amount: number;
    currency?: string;
    autoRenew?: boolean;
}

export interface MembershipContextType {
    state: {
        memberships: Membership[];
        activeMembership: Membership | null;
        membershipPlans: MembershipPlan[];
        isLoading: boolean;
        error: string | null;
    };
    actions: {
        getMyMemberships: () => Promise<Membership[]>;
        getActiveMembership: () => Promise<Membership | null>;
        createMembership: (data: CreateMembershipData) => Promise<Membership>;
        cancelMembership: (membershipId: string) => Promise<Membership>;
        getMembershipPlans: () => Promise<MembershipPlan[]>;
        refreshMemberships: () => Promise<void>;
    };
}