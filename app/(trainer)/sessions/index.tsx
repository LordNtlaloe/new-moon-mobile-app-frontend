// @/app/(admin)/sessions/index.tsx
import useUser from '@/context/user-context/hook';
import { appTheme } from '@/theme';
import { useI18n, useStreamVideoClient } from '@stream-io/video-react-native-sdk';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type SessionType = 'meeting' | 'audio_room' | 'livestream';

interface AdminSession {
    id: string;
    type: SessionType;
    title: string;
    description?: string;
    creatorName: string;
    creatorId: string;
    participantCount: number;
    startedAt: Date;
    isActive: boolean;
}

export default function AdminSessionsScreen() {
    const client = useStreamVideoClient();
    const { currentUser } = useUser();
    const { t } = useI18n();
    const [sessions, setSessions] = useState<AdminSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showCreateMenu, setShowCreateMenu] = useState(false);

    const loadAllSessions = useCallback(async () => {
        if (!client) return;

        try {
            setLoading(true);

            // Admin can see ALL sessions
            const [meetings, audioRooms, livestreams] = await Promise.all([
                client.queryCalls({
                    filter_conditions: { type: 'default' },
                    sort: [{ field: 'created_at', direction: -1 }],
                    limit: 100,
                }),
                client.queryCalls({
                    filter_conditions: { type: 'audio_room' },
                    sort: [{ field: 'created_at', direction: -1 }],
                    limit: 100,
                }),
                client.queryCalls({
                    filter_conditions: { type: 'livestream' },
                    sort: [{ field: 'created_at', direction: -1 }],
                    limit: 100,
                }),
            ]);

            const allSessions: AdminSession[] = [
                ...meetings.calls.map(call => ({
                    id: call.id,
                    type: 'meeting' as SessionType,
                    title: call.state.custom?.title || `Meeting ${call.id.slice(0, 8)}`,
                    description: call.state.custom?.description,
                    creatorName: call.state.createdBy?.name || 'Unknown',
                    creatorId: call.state.createdBy?.id || '',
                    participantCount: call.state.participantCount || 0,
                    startedAt: new Date(call.state.createdAt || Date.now()),
                    isActive: !call.state.endedAt,
                })),
                ...audioRooms.calls.map(call => ({
                    id: call.id,
                    type: 'audio_room' as SessionType,
                    title: call.state.custom?.title || `Room ${call.id.slice(0, 8)}`,
                    description: call.state.custom?.description,
                    creatorName: call.state.createdBy?.name || 'Unknown',
                    creatorId: call.state.createdBy?.id || '',
                    participantCount: call.state.participantCount || 0,
                    startedAt: new Date(call.state.createdAt || Date.now()),
                    isActive: !call.state.endedAt,
                })),
                ...livestreams.calls.map(call => ({
                    id: call.id,
                    type: 'livestream' as SessionType,
                    title: call.state.custom?.title || `Stream ${call.id.slice(0, 8)}`,
                    description: call.state.custom?.description,
                    creatorName: call.state.createdBy?.name || 'Unknown',
                    creatorId: call.state.createdBy?.id || '',
                    participantCount: call.state.participantCount || 0,
                    startedAt: new Date(call.state.createdAt || Date.now()),
                    isActive: !call.state.endedAt,
                })),
            ];

            allSessions.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
            setSessions(allSessions);
        } catch (error) {
            console.error('Error loading sessions:', error);
            Alert.alert('Error', 'Failed to load sessions');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [client]);

    useEffect(() => {
        loadAllSessions();
    }, [loadAllSessions]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadAllSessions();
    }, [loadAllSessions]);

    const joinSession = useCallback((session: AdminSession) => {
        // router.push(`/(admin)/sessions/${session.id}/${session.type}`);
    }, []);

    const endSession = useCallback(async (session: AdminSession) => {
        Alert.alert(
            t('End Session'),
            t('Are you sure you want to end this session? This action cannot be undone.'),
            [
                { text: t('Cancel'), style: 'cancel' },
                {
                    text: t('End'),
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const call = client?.call(session.type, session.id);
                            await call?.endCall();
                            await loadAllSessions();
                            Alert.alert(t('Success'), t('Session ended successfully'));
                        } catch (error) {
                            console.error('Error ending session:', error);
                            Alert.alert('Error', 'Failed to end session');
                        }
                    },
                },
            ]
        );
    }, [client, loadAllSessions, t]);

    const renderSessionCard = ({ item }: { item: AdminSession }) => (
        <Pressable
            style={({ pressed }) => [
                styles.sessionCard,
                pressed && styles.sessionCardPressed,
                !item.isActive && styles.sessionCardInactive,
            ]}
            onPress={() => item.isActive && joinSession(item)}
            disabled={!item.isActive}
        >
            <View style={styles.sessionHeader}>
                <View style={[styles.typeBadge, styles[`${item.type}Badge`]]}>
                    <Text style={styles.typeBadgeText}>
                        {item.type === 'audio_room' ? 'Audio Room' :
                            item.type === 'livestream' ? 'Live Stream' : 'Meeting'}
                    </Text>
                </View>
                {item.isActive ? (
                    <View style={styles.liveIndicator}>
                        <View style={styles.liveDot} />
                        <Text style={styles.liveText}>ACTIVE</Text>
                    </View>
                ) : (
                    <Text style={styles.endedText}>Ended</Text>
                )}
            </View>

            <Text style={styles.sessionTitle}>{item.title}</Text>
            {item.description && (
                <Text style={styles.sessionDescription} numberOfLines={2}>
                    {item.description}
                </Text>
            )}

            <View style={styles.sessionFooter}>
                <View>
                    <Text style={styles.creatorName}>Host: {item.creatorName}</Text>
                    <Text style={styles.participantCount}>
                        {item.participantCount} {item.participantCount === 1 ? 'participant' : 'participants'}
                    </Text>
                </View>
                {item.isActive && (
                    <Pressable
                        style={styles.endButton}
                        onPress={(e) => {
                            e.stopPropagation();
                            endSession(item);
                        }}
                    >
                        <Text style={styles.endButtonText}>{t('End')}</Text>
                    </Pressable>
                )}
            </View>
        </Pressable>
    );

    const CreateMenu = () => (
        <View style={styles.createMenu}>
            <Pressable
                style={styles.createMenuItem}
                onPress={() => {
                    setShowCreateMenu(false);
                    // router.push('/(admin)/sessions/create-meeting');
                }}
            >
                <Text style={styles.createMenuText}>📹 {t('Create Meeting')}</Text>
            </Pressable>
            <Pressable
                style={styles.createMenuItem}
                onPress={() => {
                    setShowCreateMenu(false);
                    // router.push('/(admin)/sessions/create-audio-room');
                }}
            >
                <Text style={styles.createMenuText}>🎙️ {t('Create Audio Room')}</Text>
            </Pressable>
            <Pressable
                style={styles.createMenuItem}
                onPress={() => {
                    setShowCreateMenu(false);
                    // router.push('/(admin)/sessions/create-livestream');
                }}
            >
                <Text style={styles.createMenuText}>📡 {t('Start Livestream')}</Text>
            </Pressable>
            <Pressable
                style={[styles.createMenuItem, styles.cancelItem]}
                onPress={() => setShowCreateMenu(false)}
            >
                <Text style={styles.cancelText}>{t('Cancel')}</Text>
            </Pressable>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <SafeAreaView style={styles.container}>
                <ActivityIndicator size="large" color={appTheme.colors.primary} />
            </SafeAreaView>
        );
    }

    const activeSessions = sessions.filter(s => s.isActive);
    const endedSessions = sessions.filter(s => !s.isActive);

    return (
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{t('All Sessions')}</Text>
                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statNumber}>{activeSessions.length}</Text>
                        <Text style={styles.statLabel}>Active</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statNumber}>{endedSessions.length}</Text>
                        <Text style={styles.statLabel}>Ended</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statNumber}>{sessions.length}</Text>
                        <Text style={styles.statLabel}>Total</Text>
                    </View>
                </View>
            </View>

            {showCreateMenu && <CreateMenu />}

            <FlatList
                data={sessions}
                renderItem={renderSessionCard}
                keyExtractor={(item) => `${item.type}-${item.id}`}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>{t('No sessions yet')}</Text>
                        <Text style={styles.emptySubtext}>
                            {t('Create your first session to get started')}
                        </Text>
                    </View>
                }
            />

            <Pressable
                style={styles.createButton}
                onPress={() => setShowCreateMenu(true)}
            >
                <Text style={styles.createButtonText}>+ {t('Create')}</Text>
            </Pressable>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#000', marginBottom: 16 },
    statsRow: { flexDirection: 'row', gap: 12 },
    statBox: { flex: 1, backgroundColor: '#f8f9fa', padding: 12, borderRadius: 8, alignItems: 'center' },
    statNumber: { fontSize: 20, fontWeight: 'bold', color: appTheme.colors.primary },
    statLabel: { fontSize: 12, color: '#666', marginTop: 4 },
    listContent: { padding: 16 },
    sessionCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
    sessionCardPressed: { opacity: 0.7 },
    sessionCardInactive: { opacity: 0.6, backgroundColor: '#f9f9f9' },
    sessionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    typeBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
    meetingBadge: { backgroundColor: '#E3F2FD' },
    audio_roomBadge: { backgroundColor: '#F3E5F5' },
    livestreamBadge: { backgroundColor: '#FFEBEE' },
    typeBadgeText: { fontSize: 12, fontWeight: '600', color: '#333' },
    liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4CAF50' },
    liveText: { fontSize: 12, fontWeight: '700', color: '#4CAF50' },
    endedText: { fontSize: 12, fontWeight: '600', color: '#999' },
    sessionTitle: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 6 },
    sessionDescription: { fontSize: 14, color: '#666', marginBottom: 12 },
    sessionFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    creatorName: { fontSize: 13, color: '#666', marginBottom: 2 },
    participantCount: { fontSize: 13, color: appTheme.colors.primary, fontWeight: '500' },
    endButton: { backgroundColor: '#FF3B30', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6 },
    endButtonText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
    emptyText: { fontSize: 16, fontWeight: '600', color: '#666', marginBottom: 8 },
    emptySubtext: { fontSize: 14, color: '#999', textAlign: 'center', paddingHorizontal: 40 },
    createButton: { position: 'absolute', bottom: 20, right: 20, backgroundColor: appTheme.colors.primary, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 8 },
    createButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    createMenu: { position: 'absolute', bottom: 100, right: 20, backgroundColor: '#fff', borderRadius: 12, padding: 8, minWidth: 220, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 10, zIndex: 1000 },
    createMenuItem: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 8 },
    createMenuText: { fontSize: 16, fontWeight: '500', color: '#000' },
    cancelItem: { borderTopWidth: 1, borderTopColor: '#e0e0e0', marginTop: 4 },
    cancelText: { fontSize: 16, fontWeight: '600', color: '#FF3B30', textAlign: 'center' },
});