// screens/UserDetailScreen.tsx
import { useUserManagement } from '@/context/user-management-context/context';
import { Role } from '@/context/user-management-context/types';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function UserDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { state, actions } = useUserManagement();
    const [loading, setLoading] = useState(true);
    const [showActions, setShowActions] = useState(false);

    const user = state.currentUser;

    useEffect(() => {
        if (id) {
            loadUser();
        }
    }, [id]);

    const loadUser = async () => {
        setLoading(true);
        try {
            await actions.fetchUserById(id);
        } catch (error) {
            Alert.alert('Error', 'Failed to load user details');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete User',
            `Are you sure you want to delete ${user?.firstName} ${user?.lastName}? This action cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                            await actions.deleteUser(id);
                            Alert.alert('Success', 'User deleted successfully');
                            router.back();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete user');
                        }
                    },
                },
            ]
        );
    };

    const handleRevokeTokens = () => {
        Alert.alert(
            'Revoke Tokens',
            'This will log the user out from all devices. Continue?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Revoke',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                            await actions.revokeUserTokens(id);
                            Alert.alert('Success', 'All refresh tokens revoked');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to revoke tokens');
                        }
                    },
                },
            ]
        );
    };

    const handleToggleVerification = () => {
        if (!user) return;

        const action = user.isVerified ? 'unverify' : 'verify';
        const message = user.isVerified
            ? 'Mark user as unverified?'
            : 'Mark user as verified?';

        Alert.alert('Change Verification', message, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Confirm',
                onPress: async () => {
                    try {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        await actions.updateUser(id, { isVerified: !user.isVerified });
                        Alert.alert('Success', `User ${action}ed successfully`);
                    } catch (error) {
                        Alert.alert('Error', `Failed to ${action} user`);
                    }
                },
            },
        ]);
    };

    const getRoleColor = (role: Role) => {
        switch (role) {
            case 'ADMIN': return '#8b5cf6';
            case 'TRAINER': return '#f59e0b';
            case 'CLIENT': return '#10b981';
            default: return '#6b7280';
        }
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8b5cf6" />
                <Text style={styles.loadingText}>Loading user details...</Text>
            </View>
        );
    }

    if (!user) {
        return (
            <View style={styles.errorContainer}>
                <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
                <Text style={styles.errorTitle}>User Not Found</Text>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const roleColor = getRoleColor(user.role);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={roleColor} />

            {/* Header */}
            <LinearGradient
                colors={[roleColor, roleColor]}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity
                        style={styles.backButtonHeader}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>

                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>
                            {user.firstName} {user.lastName}
                        </Text>
                        <Text style={styles.headerSubtitle}>{user.email}</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.headerAction}
                        onPress={() => setShowActions(!showActions)}
                    >
                        <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            {/* Actions Menu */}
            {showActions && (
                <View style={styles.actionsMenu}>
                    <TouchableOpacity
                        style={styles.actionItem}
                        onPress={handleToggleVerification}
                    >
                        <Ionicons
                            name={user.isVerified ? 'close-circle' : 'checkmark-circle'}
                            size={20}
                            color={user.isVerified ? '#ef4444' : '#10b981'}
                        />
                        <Text style={styles.actionText}>
                            {user.isVerified ? 'Mark as Unverified' : 'Mark as Verified'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionItem}
                        onPress={handleRevokeTokens}
                    >
                        <Ionicons name="key" size={20} color="#f59e0b" />
                        <Text style={styles.actionText}>Revoke All Tokens</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionItem}
                        onPress={handleDelete}
                    >
                        <Ionicons name="trash" size={20} color="#ef4444" />
                        <Text style={styles.actionText}>Delete User</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionItem}
                        onPress={() => {
                            setShowActions(false);
                            // Navigate to edit screen
                        }}
                    >
                        <Ionicons name="create" size={20} color="#3b82f6" />
                        <Text style={styles.actionText}>Edit User</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Content */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* User Info Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>User Information</Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Role:</Text>
                        <View style={[styles.roleBadge, { backgroundColor: `${roleColor}20` }]}>
                            <Ionicons
                                name={user.role === 'ADMIN' ? 'shield' : user.role === 'TRAINER' ? 'fitness' : 'person'}
                                size={14}
                                color={roleColor}
                            />
                            <Text style={[styles.roleText, { color: roleColor }]}>
                                {user.role}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Status:</Text>
                        <View style={[
                            styles.statusBadge,
                            { backgroundColor: user.isVerified ? '#10b98120' : '#ef444420' }
                        ]}>
                            <Ionicons
                                name={user.isVerified ? 'checkmark-circle' : 'close-circle'}
                                size={14}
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

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Joined:</Text>
                        <Text style={styles.infoValue}>{formatDate(user.createdAt)}</Text>
                    </View>

                    {user.updatedAt && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Last Updated:</Text>
                            <Text style={styles.infoValue}>{formatDate(user.updatedAt)}</Text>
                        </View>
                    )}
                </View>

                {/* Profile Details */}
                {user.clientProfile && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Client Profile</Text>

                        {user.clientProfile.phone && (
                            <View style={styles.infoRow}>
                                <Ionicons name="call-outline" size={16} color="#6b7280" />
                                <Text style={styles.infoLabel}>Phone:</Text>
                                <Text style={styles.infoValue}>{user.clientProfile.phone}</Text>
                            </View>
                        )}

                        {user.clientProfile.assignedTrainer && (
                            <View style={styles.infoRow}>
                                <Ionicons name="person-outline" size={16} color="#6b7280" />
                                <Text style={styles.infoLabel}>Trainer:</Text>
                                <Text style={styles.infoValue}>
                                    {user.clientProfile.assignedTrainer.firstName} {user.clientProfile.assignedTrainer.lastName}
                                </Text>
                            </View>
                        )}
                    </View>
                )}

                {user.staffProfile && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Staff Profile</Text>

                        <View style={styles.infoRow}>
                            <Ionicons name="business-outline" size={16} color="#6b7280" />
                            <Text style={styles.infoLabel}>Department:</Text>
                            <Text style={styles.infoValue}>{user.staffProfile.department}</Text>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="checkmark-circle-outline" size={16} color="#6b7280" />
                            <Text style={styles.infoLabel}>Status:</Text>
                            <Text style={styles.infoValue}>
                                {user.staffProfile.isActive ? 'Active' : 'Inactive'}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Session Info */}
                {user.refreshTokens && user.refreshTokens.length > 0 && (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Active Sessions</Text>
                        <Text style={styles.sessionCount}>
                            {user.refreshTokens.filter((t: { revoked: any; }) => !t.revoked).length} active session(s)
                        </Text>

                        {user.refreshTokens.slice(0, 3).map((token: { id: React.Key | null | undefined; revoked: any; createdAt: Date; }) => (
                            <View key={token.id} style={styles.sessionItem}>
                                <Ionicons
                                    name={token.revoked ? 'close-circle' : 'checkmark-circle'}
                                    size={16}
                                    color={token.revoked ? '#ef4444' : '#10b981'}
                                />
                                <Text style={styles.sessionText}>
                                    Created {formatDate(token.createdAt)}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Danger Zone */}
                <View style={[styles.card, styles.dangerCard]}>
                    <Text style={[styles.cardTitle, styles.dangerTitle]}>Danger Zone</Text>

                    <TouchableOpacity
                        style={styles.dangerButton}
                        onPress={handleRevokeTokens}
                    >
                        <Ionicons name="key" size={20} color="#f59e0b" />
                        <Text style={styles.dangerButtonText}>Revoke All Tokens</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.dangerButton, styles.deleteButton]}
                        onPress={handleDelete}
                    >
                        <Ionicons name="trash" size={20} color="#ef4444" />
                        <Text style={[styles.dangerButtonText, styles.deleteButtonText]}>
                            Delete User
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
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
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    errorTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#4b5563',
        marginTop: 16,
        marginBottom: 24,
    },
    backButton: {
        backgroundColor: '#8b5cf6',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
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
    backButtonHeader: {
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
        color: 'rgba(255, 255, 255, 0.9)',
    },
    headerAction: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionsMenu: {
        position: 'absolute',
        top: 140,
        right: 20,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
        zIndex: 1000,
        minWidth: 200,
    },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        gap: 12,
    },
    actionText: {
        fontSize: 14,
        color: '#4b5563',
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 12,
    },
    infoLabel: {
        fontSize: 14,
        color: '#6b7280',
        minWidth: 80,
    },
    infoValue: {
        fontSize: 14,
        color: '#1f2937',
        fontWeight: '500',
        flex: 1,
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        gap: 6,
    },
    roleText: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        gap: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    sessionCount: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 12,
    },
    sessionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    sessionText: {
        fontSize: 12,
        color: '#9ca3af',
    },
    dangerCard: {
        borderWidth: 1,
        borderColor: '#fee2e2',
        backgroundColor: '#fef2f2',
    },
    dangerTitle: {
        color: '#991b1b',
    },
    dangerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#fff',
        marginBottom: 12,
        gap: 12,
        borderWidth: 1,
        borderColor: '#f3f4f6',
    },
    dangerButtonText: {
        fontSize: 16,
        color: '#4b5563',
        flex: 1,
    },
    deleteButton: {
        backgroundColor: '#fee2e2',
        borderColor: '#fca5a5',
    },
    deleteButtonText: {
        color: '#dc2626',
    },
});