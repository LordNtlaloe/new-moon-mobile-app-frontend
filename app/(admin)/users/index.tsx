// screens/UserManagementScreen.tsx
import { BulkActionsBar } from '@/components/admin/bulk-actions-bar';
import UserStatsCard from '@/components/admin/user-stats';
import { UserList } from '@/components/admin/users-table';
import { useUserManagement } from '@/context/user-management-context/context';
import { useUserFilters, useUserList } from '@/context/user-management-context/hook';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function UserManagementScreen() {
    const router = useRouter();
    const { state, actions } = useUserManagement();
    const { activeFilters, setFilters, clearFilters } = useUserFilters();
    const { refresh } = useUserList();
    const [refreshing, setRefreshing] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    // Initial data fetch
    useEffect(() => {
        actions.fetchUsers();
        actions.fetchUserStats();
    }, []);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        await Promise.all([
            actions.fetchUsers(),
            actions.fetchUserStats(),
        ]);
        setRefreshing(false);
    }, [actions]);

    const handleFilterPress = useCallback((filter: any) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setFilters(filter);
        actions.fetchUsers();
    }, [setFilters, actions]);

    const handleClearFilters = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        clearFilters();
        actions.fetchUsers();
    }, [clearFilters, actions]);

    const handleUserPress = useCallback((user: any) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push({
            pathname: '/(admin)/users/[id]',
            params: { id: user.id },
        });
    }, [router]);

    const handleCreateUser = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert('Coming Soon', 'User creation feature coming soon!');
    }, []);

    const handleExport = useCallback(async () => {
        try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Coming Soon', 'Export feature coming soon!');
        } catch (error: any) {
            Alert.alert('Export Failed', error.message);
        }
    }, []);

    const handleRoleFilter = useCallback((role: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setFilters({ role: role as any });
        actions.fetchUsers();
        setShowFilters(false);
    }, [setFilters, actions]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#8b5cf6" />

            {/* Header */}
            <LinearGradient
                colors={['#8b5cf6', '#7c3aed']}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>

                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>User Management</Text>
                        <Text style={styles.headerSubtitle}>
                            {state.userStats?.totalUsers || 0} total users
                        </Text>
                    </View>

                    <View style={styles.headerActions}>
                        <TouchableOpacity
                            style={styles.headerAction}
                            onPress={() => setShowFilters(!showFilters)}
                        >
                            <Ionicons
                                name="filter"
                                size={20}
                                color={activeFilters.hasActiveFilters ? '#fbbf24' : '#fff'}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.headerAction}
                            onPress={handleExport}
                        >
                            <Ionicons name="download-outline" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>
            </LinearGradient>

            {/* Filters */}
            {showFilters && (
                <View style={styles.filtersContainer}>
                    <View style={styles.filtersHeader}>
                        <Text style={styles.filtersTitle}>Filter by Role</Text>
                        {activeFilters.hasActiveFilters && (
                            <TouchableOpacity onPress={handleClearFilters}>
                                <Text style={styles.clearFiltersText}>Clear All</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    <View style={styles.roleFilters}>
                        {['ADMIN', 'TRAINER', 'CLIENT'].map((role) => (
                            <TouchableOpacity
                                key={role}
                                style={[
                                    styles.roleFilterButton,
                                    activeFilters.role === role && styles.roleFilterButtonActive,
                                ]}
                                onPress={() => handleRoleFilter(role)}
                            >
                                <Text
                                    style={[
                                        styles.roleFilterText,
                                        activeFilters.role === role && styles.roleFilterTextActive,
                                    ]}
                                >
                                    {role}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.statusFilters}>
                        <Text style={styles.filtersTitle}>Filter by Status</Text>
                        <View style={styles.statusButtons}>
                            <TouchableOpacity
                                style={[
                                    styles.statusButton,
                                    activeFilters.isVerified === true && styles.statusButtonActive,
                                ]}
                                onPress={() => handleFilterPress({ isVerified: true })}
                            >
                                <Ionicons
                                    name="checkmark-circle"
                                    size={16}
                                    color={activeFilters.isVerified === true ? '#10b981' : '#9ca3af'}
                                />
                                <Text style={styles.statusButtonText}>Verified</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.statusButton,
                                    activeFilters.isVerified === false && styles.statusButtonActive,
                                ]}
                                onPress={() => handleFilterPress({ isVerified: false })}
                            >
                                <Ionicons
                                    name="close-circle"
                                    size={16}
                                    color={activeFilters.isVerified === false ? '#ef4444' : '#9ca3af'}
                                />
                                <Text style={styles.statusButtonText}>Unverified</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}

            {/* Active Filters Badges */}
            {activeFilters.hasActiveFilters && (
                <View style={styles.activeFilters}>
                    {activeFilters.role && (
                        <View style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>Role: {activeFilters.role}</Text>
                            <TouchableOpacity
                                onPress={() => setFilters({ role: undefined })}
                            >
                                <Ionicons name="close" size={14} color="#6b7280" />
                            </TouchableOpacity>
                        </View>
                    )}
                    {activeFilters.isVerified !== undefined && (
                        <View style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>
                                Status: {activeFilters.isVerified ? 'Verified' : 'Unverified'}
                            </Text>
                            <TouchableOpacity
                                onPress={() => setFilters({ isVerified: undefined })}
                            >
                                <Ionicons name="close" size={14} color="#6b7280" />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            )}

            {/* Content */}
            <View style={styles.content}>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={['#8b5cf6']}
                            tintColor="#8b5cf6"
                        />
                    }
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Stats Cards */}
                    <UserStatsCard title={''} value={0} icon={''} color={''} />

                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={styles.createButton}
                            onPress={handleCreateUser}
                        >
                            <LinearGradient
                                colors={['#8b5cf6', '#7c3aed']}
                                style={styles.createButtonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Ionicons name="person-add" size={20} color="#fff" />
                                <Text style={styles.createButtonText}>Create User</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.bulkButton}
                            onPress={() => Alert.alert('Coming Soon', 'Bulk import feature coming soon!')}
                        >
                            <View style={styles.bulkButtonContent}>
                                <Ionicons name="cloud-upload" size={20} color="#8b5cf6" />
                                <Text style={styles.bulkButtonText}>Bulk Import</Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* User List */}
                    <View style={styles.listHeader}>
                        <Text style={styles.listTitle}>All Users</Text>
                        <Text style={styles.listCount}>
                            {state.users.length} user{state.users.length !== 1 ? 's' : ''}
                        </Text>
                    </View>

                    <UserList
                        onUserPress={handleUserPress}
                        showSelection={true}
                    />

                    {/* Loading State */}
                    {state.loading && state.users.length === 0 && (
                        <View style={styles.loadingOverlay}>
                            <Text style={styles.loadingText}>Loading users...</Text>
                        </View>
                    )}

                    {/* Error State */}
                    {state.error && (
                        <View style={styles.errorContainer}>
                            <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
                            <Text style={styles.errorTitle}>Error Loading Users</Text>
                            <Text style={styles.errorText}>{state.error}</Text>
                            <TouchableOpacity
                                style={styles.retryButton}
                                onPress={() => {
                                    actions.fetchUsers();
                                    actions.fetchUserStats();
                                }}
                            >
                                <Text style={styles.retryButtonText}>Try Again</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>
            </View>

            {/* Bulk Actions Bar */}
            <BulkActionsBar />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitleContainer: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#e9d5ff',
    },
    headerActions: {
        flexDirection: 'row',
        gap: 12,
    },
    headerAction: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    filtersContainer: {
        backgroundColor: '#fff',
        padding: 20,
        marginHorizontal: 20,
        marginTop: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    filtersHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    filtersTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
    },
    clearFiltersText: {
        fontSize: 14,
        color: '#8b5cf6',
        fontWeight: '500',
    },
    roleFilters: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 20,
    },
    roleFilterButton: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#f3f4f6',
        alignItems: 'center',
    },
    roleFilterButtonActive: {
        backgroundColor: '#8b5cf6',
    },
    roleFilterText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6b7280',
    },
    roleFilterTextActive: {
        color: '#fff',
    },
    statusFilters: {
        marginBottom: 8,
    },
    statusButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 12,
    },
    statusButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#f3f4f6',
        gap: 8,
    },
    statusButtonActive: {
        backgroundColor: '#f3f4f6',
        borderWidth: 1,
        borderColor: '#8b5cf6',
    },
    statusButtonText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4b5563',
    },
    activeFilters: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        paddingHorizontal: 20,
        marginTop: 16,
        marginBottom: 8,
    },
    filterBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#e5e7eb',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 6,
    },
    filterBadgeText: {
        fontSize: 12,
        color: '#4b5563',
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    createButton: {
        flex: 1,
        borderRadius: 16,
        overflow: 'hidden',
    },
    createButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        gap: 8,
    },
    createButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    bulkButton: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    bulkButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        gap: 8,
    },
    bulkButtonText: {
        color: '#8b5cf6',
        fontSize: 16,
        fontWeight: '600',
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    listTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
    },
    listCount: {
        fontSize: 14,
        color: '#6b7280',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
    },
    loadingText: {
        fontSize: 16,
        color: '#6b7280',
        marginTop: 12,
    },
    errorContainer: {
        alignItems: 'center',
        padding: 40,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginTop: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    errorTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
        marginTop: 16,
    },
    errorText: {
        fontSize: 14,
        color: '#6b7280',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 24,
    },
    retryButton: {
        backgroundColor: '#8b5cf6',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});