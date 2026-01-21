// components/BulkActionsBar.tsx
import { useUserActions, useUserSelection } from '@/context/user-management-context/hook';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export const BulkActionsBar: React.FC = () => {
    const { selectedStats, hasSelection } = useUserSelection();
    const { deleteUsers, verifyUsers, unverifyUsers, bulkAction, clearSelection } = useUserActions();
    const [showActions, setShowActions] = useState(false);

    const handleDelete = () => {
        Alert.alert(
            'Delete Users',
            `Are you sure you want to delete ${selectedStats.count} user(s)? This action cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                            // Get selected user IDs from context
                            // This would come from your actual selected users state
                            await bulkAction([], 'delete'); // Pass actual user IDs
                            clearSelection();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete users');
                        }
                    },
                },
            ]
        );
    };

    const handleVerify = async () => {
        try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await verifyUsers([]); // Pass actual user IDs
            clearSelection();
        } catch (error) {
            Alert.alert('Error', 'Failed to verify users');
        }
    };

    const handleUnverify = async () => {
        try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await unverifyUsers([]); // Pass actual user IDs
            clearSelection();
        } catch (error) {
            Alert.alert('Error', 'Failed to unverify users');
        }
    };

    if (!hasSelection) return null;

    return (
        <>
            <View style={styles.container}>
                <View style={styles.selectionInfo}>
                    <Text style={styles.selectionCount}>
                        {selectedStats.count} selected
                    </Text>
                    <TouchableOpacity onPress={clearSelection}>
                        <Ionicons name="close" size={20} color="#6b7280" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => setShowActions(true)}
                >
                    <Ionicons name="ellipsis-horizontal" size={20} color="#fff" />
                    <Text style={styles.actionButtonText}>Actions</Text>
                </TouchableOpacity>
            </View>

            <Modal
                visible={showActions}
                transparent
                animationType="slide"
                onRequestClose={() => setShowActions(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowActions(false)}
                >
                    <View style={styles.actionsSheet}>
                        <View style={styles.sheetHeader}>
                            <Text style={styles.sheetTitle}>Bulk Actions</Text>
                            <TouchableOpacity onPress={() => setShowActions(false)}>
                                <Ionicons name="close" size={24} color="#6b7280" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.actionList}>
                            <TouchableOpacity
                                style={styles.actionItem}
                                onPress={handleVerify}
                            >
                                <View style={[styles.actionIcon, { backgroundColor: '#10b98120' }]}>
                                    <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                                </View>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>Verify Users</Text>
                                    <Text style={styles.actionDescription}>
                                        Mark selected users as verified
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionItem}
                                onPress={handleUnverify}
                            >
                                <View style={[styles.actionIcon, { backgroundColor: '#ef444420' }]}>
                                    <Ionicons name="close-circle" size={20} color="#ef4444" />
                                </View>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>Unverify Users</Text>
                                    <Text style={styles.actionDescription}>
                                        Mark selected users as unverified
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionItem}
                                onPress={handleDelete}
                            >
                                <View style={[styles.actionIcon, { backgroundColor: '#ef444420' }]}>
                                    <Ionicons name="trash" size={20} color="#ef4444" />
                                </View>
                                <View style={styles.actionContent}>
                                    <Text style={styles.actionTitle}>Delete Users</Text>
                                    <Text style={styles.actionDescription}>
                                        Permanently remove users
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 8,
    },
    selectionInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    selectionCount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#8b5cf6',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        gap: 6,
    },
    actionButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    actionsSheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 20,
        paddingBottom: 40,
        maxHeight: '80%',
    },
    sheetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
    },
    actionList: {
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    actionIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    actionContent: {
        flex: 1,
    },
    actionTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1f2937',
        marginBottom: 2,
    },
    actionDescription: {
        fontSize: 14,
        color: '#6b7280',
    },
});