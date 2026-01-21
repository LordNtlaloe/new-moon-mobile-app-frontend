import { ControlsPanel } from '@/components/calls/audio-room/controls-panel';
import { DescriptionPanel } from '@/components/calls/audio-room/description-panel';
import { ParticipantsPanel } from '@/components/calls/audio-room/participants-panel';
import { PermissionRequestsPanel } from '@/components/calls/audio-room/permissions-request-panel';
import {
    CallingState,
    callManager,
    OwnCapability,
    SfuModels,
    useCall,
    useCallStateHooks,
} from '@stream-io/video-react-native-sdk';
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Room({ onClose }: { onClose: () => void }) {
    const { useCallCallingState } = useCallStateHooks();
    const callingState = useCallCallingState();
    const call = useCall();

    // Initialize call manager
    useEffect(() => {
        callManager.start();
        return () => callManager.stop();
    }, []);

    // Clean up when leaving room
    useEffect(() => {
        return () => {
            if (call?.state.callingState !== CallingState.LEFT) {
                call?.leave();
            }
        };
    }, [call]);

    // Automatically close room when call ends
    useEffect(() => {
        if (callingState === CallingState.LEFT) {
            onClose();
        }
    }, [callingState, onClose]);

    // Handle live stream ended error
    useEffect(() => {
        if (!call) {
            return;
        }

        return call.on('error', (e) => {
            if (e.error?.code !== SfuModels.ErrorCode.LIVE_ENDED) {
                return;
            }
            if (!call.permissionsContext.hasPermission(OwnCapability.JOIN_BACKSTAGE)) {
                onClose();
            }
        });
    }, [call, onClose]);

    return (
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.container}>
            <DescriptionPanel onClose={onClose} />
            <ParticipantsPanel />
            <PermissionRequestsPanel />
            <ControlsPanel />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 4,
    },
});