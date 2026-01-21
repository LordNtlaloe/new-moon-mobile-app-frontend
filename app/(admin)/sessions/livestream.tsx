// @/app/(admin)/sessions/[sessionId]/livestream.tsx
import {
    Call,
    callManager,
    HostLivestream,
    StreamCall,
    useConnectedUser,
    useStreamVideoClient,
} from '@stream-io/video-react-native-sdk';
import { router, useLocalSearchParams } from 'expo-router';
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { HostLivestreamMediaControls } from '@/components/calls/live-streams/host-live-stream-media-controls';
import BottomSheetChatWrapper, { BottomSheetWrapperMethods } from '@/screens/live-stream/bottom-sheet-chat-wrapper';
import { appTheme } from '@/theme';

export default function AdminLivestreamScreen() {
    const { id } = useLocalSearchParams<{ id: string }>(); // Changed from sessionId to id
    const sessionId = id;
    const [headerFooterHidden, setHeaderFooterHidden] = useState(false);
    const videoClient = useStreamVideoClient();
    const bottomSheetWrapperRef = useRef<BottomSheetWrapperMethods>(null);
    const connectedUser = useConnectedUser();

    const call = useMemo<Call | undefined>(() => {
        if (!videoClient || !sessionId) {
            return undefined;
        }
        return videoClient.call('livestream', sessionId);
    }, [sessionId, videoClient]);

    useEffect(() => {
        const getOrCreateCall = async () => {
            try {
                if (!(call && connectedUser)) {
                    return;
                }
                await call?.join({
                    create: true,
                    data: {
                        members: [{ user_id: connectedUser.id, role: 'host' }],
                    },
                });

                const rtmp = call?.state.ingress?.rtmp;
                const streamKey = call?.streamClient?._getToken();
                console.log(
                    `For RTMP, Open OBS and go to settings -> stream
Select "custom" service, Fill the following values,
* Server: ${rtmp?.address},
* Stream key: ${streamKey}`,
                );
            } catch (error) {
                console.error('Failed to get or create call', error);
            }
        };

        getOrCreateCall();
    }, [call, connectedUser]);

    useEffect(() => {
        callManager.start();
        return () => {
            callManager.stop();
        };
    }, []);

    const CustomHostLivestreamMediaControls = useCallback(() => {
        return (
            <HostLivestreamMediaControls
                onChatButtonPress={() => {
                    bottomSheetWrapperRef.current?.open();
                }}
                isHost={true}
            />
        );
    }, []);

    const onBottomSheetClose = useCallback(() => {
        setHeaderFooterHidden(false);
    }, []);

    const onBottomSheetOpen = useCallback(() => {
        setHeaderFooterHidden(true);
    }, []);

    const handleEndStream = useCallback(() => {
        call?.leave();
        router.back();
    }, [call]);

    if (!connectedUser || !call) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={appTheme.colors.primary} />
            </View>
        );
    }

    return (
        <StreamCall call={call}>
            <BottomSheetChatWrapper
                callId={sessionId || ''}
                onBottomSheetClose={onBottomSheetClose}
                onBottomSheetOpen={onBottomSheetOpen}
                ref={bottomSheetWrapperRef}
            >
                <HostLivestream
                    HostLivestreamTopView={headerFooterHidden ? null : undefined}
                    LivestreamMediaControls={CustomHostLivestreamMediaControls}
                    onEndStreamHandler={handleEndStream}
                />
            </BottomSheetChatWrapper>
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