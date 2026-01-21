// @/components/sessions/meeting/viewer-ui.tsx
import {
    CallControlsButton,
    HangUpCallButton,
    ToggleAudioPublishingButton,
    ToggleVideoPublishingButton,
    useCallStateHooks,
} from '@stream-io/video-react-native-sdk';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export interface ViewerControlsProps {
    onLeave: () => void;
}

export function ViewerControls({ onLeave }: ViewerControlsProps) {
    const { useParticipants } = useCallStateHooks();
    const participants = useParticipants();
    const [handRaised, setHandRaised] = useState(false);

    const toggleRaiseHand = () => {
        setHandRaised(!handRaised);
        // You can emit a custom event here to notify the host
    };

    return (
        <View style={styles.container}>
            <View style={styles.topRow}>
                <Text style={styles.participantText}>
                    {participants.length} {participants.length === 1 ? 'Participant' : 'Participants'}
                </Text>
            </View>

            <View style={styles.controlsRow}>
                <ToggleAudioPublishingButton />
                <ToggleVideoPublishingButton />

                <CallControlsButton
                    onPress={toggleRaiseHand}
                    color={handRaised ? '#FFC107' : undefined}
                >
                    <Text style={styles.iconText}>{handRaised ? '🖐️' : '✋'}</Text>
                </CallControlsButton>

                <HangUpCallButton onHangupCallHandler={onLeave} />
            </View>

            <View style={styles.infoRow}>
                <Text style={styles.infoText}>
                    {handRaised ? '✋ Hand raised' : 'Tap ✋ to raise hand'}
                </Text>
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
        marginBottom: 12,
    },
    iconText: {
        fontSize: 24,
    },
    infoRow: {
        alignItems: 'center',
    },
    infoText: {
        color: '#999',
        fontSize: 12,
    },
});