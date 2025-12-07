// context/membership-plans-context/hook.ts
import { useContext } from 'react';
import { MembershipPlansContext } from './context';

export const useMembershipPlans = () => {
    const context = useContext(MembershipPlansContext);
    if (!context) {
        throw new Error('useMembershipPlans must be used within a MembershipPlansProvider');
    }

    const {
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
    } = context;

    return {
        plans,
        selectedPlan,
        selectedBillingCycle,
        isLoading,
        error,
        planComparison,
        getPlans,
        getPlanById,
        selectPlan,
        selectBillingCycle,
        comparePlans,
        refreshPlans,
    };
};

export default useMembershipPlans;