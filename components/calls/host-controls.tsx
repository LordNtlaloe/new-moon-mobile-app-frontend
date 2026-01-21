// @/components/sessions/meeting/host-controls.tsx
import {
    CallControlsButton,
    HangUpCallButton,
    ScreenShareToggleButton,
    ToggleAudioPublishingButton,
    ToggleVideoPublishingButton,
    useCall,
    useCallStateHooks,
} from '@stream-io/video-react-native-sdk';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

export interface HostControlsProps {
    onEndCall: () => void;
    participantCount: number;
}

export function HostControls({ onEndCall, participantCount }: HostControlsProps) {
    const call = useCall();
    const { useMicrophoneState, useCameraState } = useCallStateHooks();
    const { isMute: isMicMuted } = useMicrophoneState();
    const { isMute: isCameraMuted } = useCameraState();
    const [isRecording, setIsRecording] = useState(false);

    const handleEndMeeting = () => {
        Alert.alert(
            'End Meeting',
            `Are you sure you want to end this meeting for all ${participantCount} participants?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'End Meeting',
                    style: 'destructive',
                    onPress: async () => {
                        await call?.endCall();
                        onEndCall();
                    },
                },
            ]
        );
    };

    const handleMuteAll = async () => {
        Alert.alert(
            'Mute All',
            'Mute all participants?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Mute All',
                    onPress: async () => {
                        try {
                            // Mute all participants
                            await call?.muteAllUsers('audio');
                            Alert.alert('Success', 'All participants have been muted');
                        } catch (error) {
                            console.error('Error muting all:', error);
                            Alert.alert('Error', 'Failed to mute all participants');
                        }
                    },
                },
            ]
        );
    };

    const toggleRecording = async () => {
        try {
            if (isRecording) {
                await call?.stopRecording();
                setIsRecording(false);
            } else {
                await call?.startRecording();
                setIsRecording(true);
            }
        } catch (error) {
            console.error('Error toggling recording:', error);
            Alert.alert('Error', 'Failed to toggle recording');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.topRow}>
                <Text style={styles.participantText}>
                    {participantCount} {participantCount === 1 ? 'Participant' : 'Participants'}
                </Text>
            </View>

            <View style={styles.controlsRow}>
                <ToggleAudioPublishingButton />
                <ToggleVideoPublishingButton />
                <ScreenShareToggleButton />

                <CallControlsButton
                    onPress={toggleRecording}
                    color={isRecording ? '#FF3B30' : undefined}
                >
                    <Text style={styles.iconText}>⏺️</Text>
                </CallControlsButton>

                <CallControlsButton onPress={handleMuteAll}>
                    <Text style={styles.iconText}>🔇</Text>
                </CallControlsButton>
            </View>

            <View style={styles.bottomRow}>
                <Pressable style={styles.endButton} onPress={handleEndMeeting}>
                    <Text style={styles.endButtonText}>End Meeting for All</Text>
                </Pressable>

                <HangUpCallButton onHangupCallHandler={onEndCall} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        paddingVertical: 20,
        paddingHorizontal: 16,
    },
    topRow: {
        marginBottom: 16,
        alignItems: 'center',
    },
    participantText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
    },
    controlsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 16,
    },
    iconText: {
        fontSize: 24,
    },
    bottomRow: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
    },
    endButton: {
        flex: 1,
        backgroundColor: '#FF3B30',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    endButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});