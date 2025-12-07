// context/membership-context/context.tsx
import React, { createContext, FC, ReactNode, useCallback, useState } from 'react';
import useUser from '../user-context/hook';
import api from './api';
import { MembershipContextType } from './types';

export const MembershipContext = createContext<MembershipContextType | undefined>(undefined);

export const MembershipProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const { authToken, refreshToken } = useUser();

    const [memberships, setMemberships] = useState<any[]>([]);
    const [activeMembership, setActiveMembership] = useState<any>(null);
    const [membershipPlans, setMembershipPlans] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Helper for authenticated requests with auto-refresh
    const makeAuthenticatedRequest = useCallback(
        async <T,>(request: (token: string) => Promise<T>): Promise<T> => {
            if (!authToken) {
                throw new Error('No authentication token');
            }

            try {
                return await request(authToken);
            } catch (requestError: any) {
                if (
                    requestError.message?.includes('token') ||
                    requestError.message?.includes('auth') ||
                    requestError.message?.includes('expired') ||
                    requestError.message?.includes('Invalid')
                ) {
                    console.log('Token might be expired, attempting refresh...');
                    const newToken = await refreshToken();
                    if (newToken) {
                        return await request(newToken);
                    }
                }
                throw requestError;
            }
        },
        [authToken, refreshToken]
    );

    // Get user memberships
    const getMyMemberships = useCallback(async (): Promise<any[]> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('MembershipContext: Getting user memberships...');

            const response = await makeAuthenticatedRequest((token) =>
                api.getMyMemberships(token)
            );

            console.log('MembershipContext: Memberships fetched:', response.memberships.length);
            setMemberships(response.memberships);
            return response.memberships;
        } catch (err: any) {
            console.error('MembershipContext: Get memberships error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [makeAuthenticatedRequest]);

    // Get active membership
    const getActiveMembership = useCallback(async (): Promise<any | null> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('MembershipContext: Getting active membership...');

            const response = await makeAuthenticatedRequest((token) =>
                api.getActiveMembership(token)
            );

            console.log('MembershipContext: Active membership fetched:', response.membership);
            setActiveMembership(response.membership);
            return response.membership;
        } catch (err: any) {
            console.error('MembershipContext: Get active membership error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [makeAuthenticatedRequest]);

    // Create membership
    const createMembership = useCallback(async (data: any): Promise<any> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('MembershipContext: Creating membership...', data);

            const response = await makeAuthenticatedRequest((token) =>
                api.createMembership(data, token)
            );

            console.log('MembershipContext: Membership created:', response.membership);

            // Refresh memberships list
            await getMyMemberships();
            await getActiveMembership();

            return response.membership;
        } catch (err: any) {
            console.error('MembershipContext: Create membership error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [makeAuthenticatedRequest, getMyMemberships, getActiveMembership]);

    // Cancel membership
    const cancelMembership = useCallback(async (membershipId: string): Promise<any> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('MembershipContext: Cancelling membership...', membershipId);

            const response = await makeAuthenticatedRequest((token) =>
                api.cancelMembership(membershipId, token)
            );

            console.log('MembershipContext: Membership cancelled:', response.membership);

            // Refresh memberships list
            await getMyMemberships();
            await getActiveMembership();

            return response.membership;
        } catch (err: any) {
            console.error('MembershipContext: Cancel membership error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [makeAuthenticatedRequest, getMyMemberships, getActiveMembership]);

    // Get membership plans
    const getMembershipPlans = useCallback(async (): Promise<any[]> => {
        setIsLoading(true);
        setError(null);
        try {
            console.log('MembershipContext: Getting membership plans...');

            const response = await api.getMembershipPlans();

            console.log('MembershipContext: Membership plans fetched:', response.plans.length);
            setMembershipPlans(response.plans);
            return response.plans;
        } catch (err: any) {
            console.error('MembershipContext: Get membership plans error:', err);
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Refresh all membership data
    const refreshMemberships = useCallback(async (): Promise<void> => {
        try {
            await Promise.all([
                getMyMemberships(),
                getActiveMembership(),
                getMembershipPlans()
            ]);
        } catch (error) {
            console.error('Failed to refresh membership data:', error);
        }
    }, [getMyMemberships, getActiveMembership, getMembershipPlans]);

    const contextValue: MembershipContextType = {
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
    };

    return (
        <MembershipContext.Provider value={contextValue}>
            {children}
        </MembershipContext.Provider>
    );
};