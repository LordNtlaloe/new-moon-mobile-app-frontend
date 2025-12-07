// context/membership-context/hook.ts
import { useContext } from 'react';
import { MembershipContext } from './context';

export const useMembership = () => {
    const context = useContext(MembershipContext);
    if (!context) {
        throw new Error('useMembership must be used within a MembershipProvider');
    }

    const {
        state: {
            memberships,
            activeMembership,
            membershipPlans,
            isLoading,
            error,
        },
        actions: {
            getMyMemberships,
            getActiveMembership,
            createMembership,
            cancelMembership,
            getMembershipPlans,
            refreshMemberships,
        },
    } = context;

    return {
        memberships,
        activeMembership,
        membershipPlans,
        isLoading,
        error,
        getMyMemberships,
        getActiveMembership,
        createMembership,
        cancelMembership,
        getMembershipPlans,
        refreshMemberships,
    };
};

export default useMembership;