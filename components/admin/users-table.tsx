// components/UserList.tsx
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { useUserActions, useUserList, useUserSelection } from '@/context/user-management-context/hook';
import { Role, User } from '@/context/user-management-context/types';
import * as Haptics from 'expo-haptics';

interface UserListProps {
    onUserPress?: (user: User) => void;
    onEditPress?: (user: User) => void;
    showSelection?: boolean;
}

export const UserList: React.FC<UserListProps> = ({
    onUserPress,
    onEditPress,
    showSelection = true,
}) => {
    const { users, loading, getRoleColor } = useUserList();
    const { toggleSelection, clearSelection } = useUserActions();
    const { selectedUsers, hasSelection } = useUserSelection();
    const [searchQuery, setSearchQuery] = useState('');

    // Apply search filter locally with defensive checks
    const filtered = useMemo(() => {
        // Ensure users is an array
        const usersList = Array.isArray(users) ? users : [];

        if (!searchQuery.trim()) return usersList;

        const query = searchQuery.toLowerCase();
        return usersList.filter(user => {
            const emailMatch = user.email?.toLowerCase().includes(query) || false;
            const firstNameMatch = user.firstName?.toLowerCase().includes(query) || false;
            const lastNameMatch = user.lastName?.toLowerCase().includes(query) || false;

            return emailMatch || firstNameMatch || lastNameMatch;
        });
    }, [users, searchQuery]);

    const handleUserPress = (user: User) => {
        if (showSelection && hasSelection) {
            toggleSelection(user.id);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } else if (onUserPress) {
            onUserPress(user);
        }
    };

    const handleLongPress = (user: User) => {
        if (showSelection) {
            toggleSelection(user.id);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
    };

    const handleClearSelection = () => {
        clearSelection();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const getRoleIcon = (role: Role): any => {
        switch (role) {
            case 'ADMIN': return 'shield';
            case 'TRAINER': return 'fitness';
            case 'CLIENT': return 'person';
            default: return 'person';
        }
    };

    // Loading state
    if (loading && (!users || users.length === 0)) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8b5cf6" />
                <Text style={styles.loadingText}>Loading users...</Text>
            </View>
        );
    }

    // Empty state
    if (!users || users.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={64} color="#d1d5db" />
                <Text style={styles.emptyTitle}>No Users Found</Text>
                <Text style={styles.emptyDescription}>
                    There are no users in the system yet.
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color="#9ca3af" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search users by name or email..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholderTextColor="#9ca3af"
                />
                {searchQuery ? (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <Ionicons name="close-circle" size={20} color="#9ca3af" />
                    </TouchableOpacity>
                ) : null}
            </View>

            {/* Selection Header */}
            {showSelection && hasSelection && (
                <View style={styles.selectionHeader}>
                    <Text style={styles.selectionText}>
                        {selectedUsers.length} user{selectedUsers.length !== 1 ? 's' : ''} selected
                    </Text>
                    <TouchableOpacity onPress={handleClearSelection}>
                        <Ionicons name="close" size={20} color="#6b7280" />
                    </TouchableOpacity>
                </View>
            )}

            {/* User List */}
            <ScrollView
                style={styles.list}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            >
                {filtered.map((user) => {
                    const isSelected = Array.isArray(selectedUsers) && selectedUsers.some(
                        selected => selected.id === user.id
                    );
                    const roleColor = getRoleColor(user.role);

                    return (
                        <TouchableOpacity
                            key={user.id}
                            style={[
                                styles.userCard,
                                isSelected && styles.userCardSelected,
                            ]}
                            onPress={() => handleUserPress(user)}
                            onLongPress={() => handleLongPress(user)}
                            delayLongPress={300}
                            activeOpacity={0.7}
                        >
                            {/* Selection Checkbox */}
                            {showSelection && (
                                <View style={styles.selectionIndicator}>
                                    {isSelected ? (
                                        <View style={[styles.checkbox, { backgroundColor: roleColor }]}>
                                            <Ionicons name="checkmark" size={14} color="#fff" />
                                        </View>
                                    ) : (
                                        <View style={styles.checkboxEmpty} />
                                    )}
                                </View>
                            )}

                            {/* User Info */}
                            <View style={styles.userInfo}>
                                {/* User Header */}
                                <View style={styles.userHeader}>
                                    <Text style={styles.userName} numberOfLines={1}>
                                        {user.firstName} {user.lastName}
                                    </Text>
                                    <View style={styles.userBadges}>
                                        {/* Role Badge */}
                                        <View style={[styles.roleBadge, { backgroundColor: `${roleColor}20` }]}>
                                            <Ionicons
                                                name={getRoleIcon(user.role)}
                                                size={12}
                                                color={roleColor}
                                                style={styles.roleIcon}
                                            />
                                            <Text style={[styles.roleText, { color: roleColor }]}>
                                                {user.role}
                                            </Text>
                                        </View>
                                        {/* Verification Badge */}
                                        <View style={[
                                            styles.statusBadge,
                                            { backgroundColor: user.isVerified ? '#10b98120' : '#ef444420' }
                                        ]}>
                                            <Ionicons
                                                name={user.isVerified ? 'checkmark-circle' : 'close-circle'}
                                                size={12}
                                                color={user.isVerified ? '#10b981' : '#ef4444'}
                                            />
                                            <Text style={[
                                                styles.statusText,
                                                { color: user.isVerified ? '#10b981' : '#ef4444' }
                                            ]}>
                                                {user.isVerified ? 'Verified' : 'Unverified'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                {/* Email */}
                                <Text style={styles.userEmail} numberOfLines={1}>
                                    {user.email}
                                </Text>

                                {/* Meta Info */}
                                <View style={styles.userMeta}>
                                    <View style={styles.metaItem}>
                                        <Ionicons name="calendar-outline" size={14} color="#9ca3af" />
                                        <Text style={styles.metaText}>
                                            Joined {formatDate(user.createdAt)}
                                        </Text>
                                    </View>
                                    {user.phone && (
                                        <View style={styles.metaItem}>
                                            <Ionicons name="call-outline" size={14} color="#9ca3af" />
                                            <Text style={styles.metaText} numberOfLines={1}>
                                                {user.phone}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* Edit Button */}
                            {onEditPress && !hasSelection && (
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={(e) => {
                                        e.stopPropagation();
                                        onEditPress(user);
                                    }}
                                >
                                    <Ionicons name="ellipsis-horizontal" size={20} color="#9ca3af" />
                                </TouchableOpacity>
                            )}
                        </TouchableOpacity>
                    );
                })}

                {/* Empty Search Results */}
                {filtered.length === 0 && searchQuery && (
                    <View style={styles.noResultsContainer}>
                        <Ionicons name="search-outline" size={48} color="#d1d5db" />
                        <Text style={styles.noResultsTitle}>No users found</Text>
                        <Text style={styles.noResultsDescription}>
                            No users match "{searchQuery}"
                        </Text>
                        <TouchableOpacity
                            style={styles.clearSearchButton}
                            onPress={() => setSearchQuery('')}
                        >
                            <Text style={styles.clearSearchText}>Clear Search</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6b7280',
        fontWeight: '500',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#4b5563',
        marginTop: 16,
    },
    emptyDescription: {
        fontSize: 14,
        color: '#9ca3af',
        textAlign: 'center',
        marginTop: 8,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#1f2937',
        marginLeft: 12,
        marginRight: 12,
    },
    selectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f3f4f6',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 16,
    },
    selectionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4b5563',
    },
    list: {
        flex: 1,
    },
    listContent: {
        paddingBottom: 20,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    userCardSelected: {
        backgroundColor: '#f3f4f6',
        borderWidth: 2,
        borderColor: '#8b5cf6',
    },
    selectionIndicator: {
        marginRight: 12,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxEmpty: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#d1d5db',
        backgroundColor: '#fff',
    },
    userInfo: {
        flex: 1,
    },
    userHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        flex: 1,
        marginRight: 8,
    },
    userBadges: {
        flexDirection: 'row',
        gap: 8,
        flexShrink: 0,
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    roleIcon: {
        marginRight: 4,
    },
    roleText: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '600',
        marginLeft: 4,
    },
    userEmail: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 8,
    },
    userMeta: {
        flexDirection: 'row',
        gap: 16,
        flexWrap: 'wrap',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 1,
    },
    metaText: {
        fontSize: 12,
        color: '#9ca3af',
        marginLeft: 4,
    },
    editButton: {
        padding: 8,
        marginLeft: 8,
    },
    noResultsContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 20,
    },
    noResultsTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#4b5563',
        marginTop: 16,
    },
    noResultsDescription: {
        fontSize: 14,
        color: '#9ca3af',
        textAlign: 'center',
        marginTop: 8,
    },
    clearSearchButton: {
        marginTop: 20,
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#8b5cf6',
        borderRadius: 8,
    },
    clearSearchText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});