import {
    CallContent,
    useCallStateHooks,
} from '@stream-io/video-react-native-sdk';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HostControls } from './host-controls';
import { ViewerControls } from './viewer-ui';

export interface MeetingUIProps {
    callId: string;
    onEndCall: () => void;
    isHost: boolean;
}

// Custom Call Top View Component
interface CallTopViewProps {
    title: string;
    participantCount?: number;
}

function CallTopView({ title, participantCount }: CallTopViewProps) {
    const [duration, setDuration] = React.useState(0);

    React.useEffect(() => {
        const interval = setInterval(() => {
            setDuration(prev => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const formatDuration = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hrs > 0) {
            return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={topViewStyles.container}>
            <View style={topViewStyles.row}>
                <Text style={topViewStyles.title}>{title}</Text>
                {participantCount !== undefined && (
                    <View style={topViewStyles.badge}>
                        <Text style={topViewStyles.badgeText}>{participantCount}</Text>
                    </View>
                )}
            </View>
            <Text style={topViewStyles.duration}>{formatDuration(duration)}</Text>
        </View>
    );
}

const topViewStyles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    title: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    badge: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
    },
    badgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    duration: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 4,
    },
});

export function MeetingUI({ callId, onEndCall, isHost }: MeetingUIProps) {
    const { useParticipants } = useCallStateHooks();
    const participants = useParticipants();

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <View style={styles.content}>
                <CallTopView
                    title={`Meeting: ${callId}`}
                    participantCount={participants.length}
                />

                <CallContent
                    CallParticipantsList={() => null}
                    landscape={false}
                />

                {isHost ? (
                    <HostControls
                        onEndCall={onEndCall}
                        participantCount={participants.length}
                    />
                ) : (
                    <ViewerControls onLeave={onEndCall} />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    content: {
        flex: 1,
    },
});