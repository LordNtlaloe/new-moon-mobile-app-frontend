// @/app/(admin)/sessions/index.tsx
import useUser from '@/context/user-context/hook';
import { appTheme } from '@/theme';
import { useI18n, useStreamVideoClient } from '@stream-io/video-react-native-sdk';
import { router } from 'expo-router';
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
type TabType = 'active' | 'ended' | 'upcoming';

interface AdminSession {
    id: string;
    type: SessionType;
    title: string;
    description?: string;
    creatorName: string;
    creatorId: string;
    participantCount: number;
    startedAt: Date;
    scheduledFor?: Date;
    isActive: boolean;
    isUpcoming: boolean;
}

export default function AdminSessionsScreen() {
    const client = useStreamVideoClient();
    const { currentUser } = useUser();
    const { t } = useI18n();
    const [sessions, setSessions] = useState<AdminSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>('active');

    const loadAllSessions = useCallback(async () => {
        if (!client) return;

        try {
            setLoading(true);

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

            const now = new Date();
            const allSessions: AdminSession[] = [
                ...meetings.calls.map(call => {
                    const scheduledFor = call.state.custom?.scheduledFor
                        ? new Date(call.state.custom.scheduledFor)
                        : undefined;
                    const isUpcoming = scheduledFor ? scheduledFor > now : false;

                    return {
                        id: call.id,
                        type: 'meeting' as SessionType,
                        title: call.state.custom?.title || `Meeting ${call.id.slice(0, 8)}`,
                        description: call.state.custom?.description,
                        creatorName: call.state.createdBy?.name || 'Unknown',
                        creatorId: call.state.createdBy?.id || '',
                        participantCount: call.state.participantCount || 0,
                        startedAt: new Date(call.state.createdAt || Date.now()),
                        scheduledFor,
                        isActive: !call.state.endedAt && !isUpcoming,
                        isUpcoming,
                    };
                }),
                ...audioRooms.calls.map(call => {
                    const scheduledFor = call.state.custom?.scheduledFor
                        ? new Date(call.state.custom.scheduledFor)
                        : undefined;
                    const isUpcoming = scheduledFor ? scheduledFor > now : false;

                    return {
                        id: call.id,
                        type: 'audio_room' as SessionType,
                        title: call.state.custom?.title || `Room ${call.id.slice(0, 8)}`,
                        description: call.state.custom?.description,
                        creatorName: call.state.createdBy?.name || 'Unknown',
                        creatorId: call.state.createdBy?.id || '',
                        participantCount: call.state.participantCount || 0,
                        startedAt: new Date(call.state.createdAt || Date.now()),
                        scheduledFor,
                        isActive: !call.state.endedAt && !isUpcoming,
                        isUpcoming,
                    };
                }),
                ...livestreams.calls.map(call => {
                    const scheduledFor = call.state.custom?.scheduledFor
                        ? new Date(call.state.custom.scheduledFor)
                        : undefined;
                    const isUpcoming = scheduledFor ? scheduledFor > now : false;

                    return {
                        id: call.id,
                        type: 'livestream' as SessionType,
                        title: call.state.custom?.title || `Stream ${call.id.slice(0, 8)}`,
                        description: call.state.custom?.description,
                        creatorName: call.state.createdBy?.name || 'Unknown',
                        creatorId: call.state.createdBy?.id || '',
                        participantCount: call.state.participantCount || 0,
                        startedAt: new Date(call.state.createdAt || Date.now()),
                        scheduledFor,
                        isActive: !call.state.endedAt && !isUpcoming,
                        isUpcoming,
                    };
                }),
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

    const joinSession = useCallback(async (session: AdminSession) => {
        if (!client || !currentUser) return;

        try {
            console.log('=== Join Session DEBUG ===');
            console.log('Session ID:', session.id);
            console.log('Session Type:', session.type);
            console.log('Session Title:', session.title);
            console.log('Is Active:', session.isActive);
            console.log('Is Upcoming:', session.isUpcoming);
            console.log('Final route path:', `/(admin)/sessions/${session.id}`);
            console.log('About to navigate...');

            router.push(`/(admin)/sessions/${session.id}`);

            console.log('Navigation completed');
        } catch (error) {
            console.error('Error navigating to session:', error);
            Alert.alert('Error', 'Failed to open session');
        }
    }, [client, currentUser]);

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
                            const callTypeMap = {
                                'meeting': 'default',
                                'audio_room': 'audio_room',
                                'livestream': 'livestream'
                            };
                            const streamCallType = callTypeMap[session.type];
                            const call = client?.call(streamCallType, session.id);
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
                !item.isActive && !item.isUpcoming && styles.sessionCardInactive,
            ]}
            onPress={() => (item.isActive || item.isUpcoming) && joinSession(item)}
            disabled={!item.isActive && !item.isUpcoming}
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
                ) : item.isUpcoming ? (
                    <View style={styles.upcomingIndicator}>
                        <Text style={styles.upcomingText}>UPCOMING</Text>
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

            {item.isUpcoming && item.scheduledFor && (
                <Text style={styles.scheduledTime}>
                    Scheduled: {item.scheduledFor.toLocaleString()}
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

    if (loading && !refreshing) {
        return (
            <SafeAreaView style={styles.container}>
                <ActivityIndicator size="large" color={appTheme.colors.primary} />
            </SafeAreaView>
        );
    }

    const activeSessions = sessions.filter(s => s.isActive);
    const endedSessions = sessions.filter(s => !s.isActive && !s.isUpcoming);
    const upcomingSessions = sessions.filter(s => s.isUpcoming);

    const getFilteredSessions = () => {
        switch (activeTab) {
            case 'active':
                return activeSessions;
            case 'ended':
                return endedSessions;
            case 'upcoming':
                return upcomingSessions;
            default:
                return [];
        }
    };

    const filteredSessions = getFilteredSessions();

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
                        <Text style={styles.statNumber}>{upcomingSessions.length}</Text>
                        <Text style={styles.statLabel}>Upcoming</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statNumber}>{endedSessions.length}</Text>
                        <Text style={styles.statLabel}>Ended</Text>
                    </View>
                </View>
            </View>

            <View style={styles.tabContainer}>
                <Pressable
                    style={[styles.tab, activeTab === 'active' && styles.activeTab]}
                    onPress={() => setActiveTab('active')}
                >
                    <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>
                        Active ({activeSessions.length})
                    </Text>
                </Pressable>
                <Pressable
                    style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
                    onPress={() => setActiveTab('upcoming')}
                >
                    <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
                        Upcoming ({upcomingSessions.length})
                    </Text>
                </Pressable>
                <Pressable
                    style={[styles.tab, activeTab === 'ended' && styles.activeTab]}
                    onPress={() => setActiveTab('ended')}
                >
                    <Text style={[styles.tabText, activeTab === 'ended' && styles.activeTabText]}>
                        Ended ({endedSessions.length})
                    </Text>
                </Pressable>
            </View>

            <FlatList
                data={filteredSessions}
                renderItem={renderSessionCard}
                keyExtractor={(item) => `${item.type}-${item.id}`}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>
                            {activeTab === 'active' && t('No active sessions')}
                            {activeTab === 'upcoming' && t('No upcoming sessions')}
                            {activeTab === 'ended' && t('No ended sessions')}
                        </Text>
                    </View>
                }
            />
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
    tabContainer: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
    tab: { flex: 1, paddingVertical: 16, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
    activeTab: { borderBottomColor: appTheme.colors.primary },
    tabText: { fontSize: 14, fontWeight: '500', color: '#666' },
    activeTabText: { color: appTheme.colors.primary, fontWeight: '600' },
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
    upcomingIndicator: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#FFF3E0', borderRadius: 4 },
    upcomingText: { fontSize: 12, fontWeight: '700', color: '#F57C00' },
    endedText: { fontSize: 12, fontWeight: '600', color: '#999' },
    sessionTitle: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 6 },
    sessionDescription: { fontSize: 14, color: '#666', marginBottom: 12 },
    scheduledTime: { fontSize: 13, color: '#F57C00', marginBottom: 12, fontWeight: '500' },
    sessionFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    creatorName: { fontSize: 13, color: '#666', marginBottom: 2 },
    participantCount: { fontSize: 13, color: appTheme.colors.primary, fontWeight: '500' },
    endButton: { backgroundColor: '#FF3B30', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6 },
    endButtonText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
    emptyText: { fontSize: 16, fontWeight: '600', color: '#666', marginBottom: 8 },
});