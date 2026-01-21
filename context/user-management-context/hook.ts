// context/user-management-context/hook.ts
import { useCallback, useMemo } from 'react';
import { useUserManagement } from './context';
import { Role } from './types';

export const useUserList = () => {
    const { state, actions } = useUserManagement();

    const getFilteredUsers = useCallback((filters?: {
        role?: Role;
        isVerified?: boolean;
        search?: string;
    }) => {
        // Defensive check - ensure users is always an array
        let users = Array.isArray(state.users) ? state.users : [];

        if (filters?.role) {
            users = users.filter(user => user.role === filters.role);
        }

        if (filters?.isVerified !== undefined) {
            users = users.filter(user => user.isVerified === filters.isVerified);
        }

        if (filters?.search) {
            const searchLower = filters.search.toLowerCase();
            users = users.filter(user =>
                user.email?.toLowerCase().includes(searchLower) ||
                user.firstName?.toLowerCase().includes(searchLower) ||
                user.lastName?.toLowerCase().includes(searchLower)
            );
        }

        return users;
    }, [state.users]);

    const getStats = useMemo(() => {
        // Check if userStats exists
        if (!state.userStats) return null;

        return {
            total: state.userStats.totalUsers || 0,
            clients: state.userStats.byRole?.clients || 0,
            trainers: state.userStats.byRole?.trainers || 0,
            admins: state.userStats.byRole?.admins || 0,
            verified: state.userStats.verifiedUsers || 0,
            unverified: state.userStats.unverifiedUsers || 0,
            recent: state.userStats.recentUsers || 0,
        };
    }, [state.userStats]);

    const getRoleColor = useCallback((role: Role): string => {
        switch (role) {
            case 'ADMIN': return '#8b5cf6';
            case 'TRAINER': return '#f59e0b';
            case 'CLIENT': return '#10b981';
            default: return '#6b7280';
        }
    }, []);

    const getStatusColor = useCallback((isVerified: boolean): string => {
        return isVerified ? '#10b981' : '#ef4444';
    }, []);

    return {
        users: Array.isArray(state.users) ? state.users : [],
        filteredUsers: getFilteredUsers,
        loading: state.loading,
        selectedUsers: Array.isArray(state.selectedUsers) ? state.selectedUsers : [],
        stats: getStats,
        getRoleColor,
        getStatusColor,
        refresh: actions.fetchUsers,
    };
};

export const useUserActions = () => {
    const { actions } = useUserManagement();

    return {
        updateUser: actions.updateUser,
        deleteUser: actions.deleteUser,
        deleteUsers: actions.deleteUsers,
        verifyUsers: actions.verifyUsers,
        unverifyUsers: actions.unverifyUsers,
        revokeTokens: actions.revokeUserTokens,
        bulkAction: actions.bulkAction,
        toggleSelection: actions.toggleUserSelection,
        selectAll: actions.selectAllUsers,
        clearSelection: actions.clearSelection,
    };
};

export const useUserFilters = () => {
    const { state, actions } = useUserManagement();

    const activeFilters = useMemo(() => {
        const filters = state.filters || {};
        return {
            role: filters.role,
            isVerified: filters.isVerified,
            search: filters.search,
            hasActiveFilters: Boolean(
                filters.role ||
                filters.isVerified !== undefined ||
                filters.search
            ),
        };
    }, [state.filters]);

    return {
        filters: state.filters || {},
        activeFilters,
        setFilters: actions.setFilters,
        clearFilters: actions.clearFilters,
        applyFilters: actions.fetchUsers,
    };
};

export const useUserSelection = () => {
    const { state } = useUserManagement();

    const selectedUsers = useMemo(() => {
        // Check if users and selectedUsers exist and are arrays
        if (!Array.isArray(state.users) || !Array.isArray(state.selectedUsers)) {
            return [];
        }

        return state.users.filter(user => state.selectedUsers.includes(user.id));
    }, [state.users, state.selectedUsers]);

    const selectedStats = useMemo(() => {
        const stats = {
            count: selectedUsers.length,
            roles: {} as Record<Role, number>,
            verified: 0,
            unverified: 0,
        };

        selectedUsers.forEach(user => {
            stats.roles[user.role] = (stats.roles[user.role] || 0) + 1;
            if (user.isVerified) stats.verified++;
            else stats.unverified++;
        });

        return stats;
    }, [selectedUsers]);

    const usersArray = Array.isArray(state.users) ? state.users : [];
    const selectedArray = Array.isArray(state.selectedUsers) ? state.selectedUsers : [];

    return {
        selectedUsers,
        selectedStats,
        isAllSelected: selectedArray.length === usersArray.length && usersArray.length > 0,
        hasSelection: selectedArray.length > 0,
    };
};