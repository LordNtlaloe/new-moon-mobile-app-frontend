// @/app/(client)/sessions/[sessionId]/meeting.tsx
import { MeetingUI } from '@/components/calls/meeting-ui';
import { appTheme } from '@/theme';
import {
    Call,
    StreamCall,
    useStreamVideoClient,
} from '@stream-io/video-react-native-sdk';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function ClientMeetingScreen() {
    const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
    const client = useStreamVideoClient();

    const call = useMemo<Call | undefined>(() => {
        if (!client || !sessionId) {
            return undefined;
        }
        return client.call('default', sessionId);
    }, [client, sessionId]);

    useEffect(() => {
        const joinCall = async () => {
            try {
                if (!call) return;
                // Client joins as participant, not host
                await call.join();
            } catch (error) {
                console.error('Failed to join call', error);
                router.back();
            }
        };

        joinCall();
    }, [call]);

    const handleLeaveCall = async () => {
        try {
            await call?.leave();
            router.back();
        } catch (error) {
            console.error('Error leaving call:', error);
            router.back();
        }
    };

    if (!call) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={appTheme.colors.primary} />
            </View>
        );
    }

    return (
        <StreamCall call={call}>
            <MeetingUI
                callId={sessionId || ''}
                onEndCall={handleLeaveCall}
                isHost={false} // Client is NOT a host
            />
        </StreamCall>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
});