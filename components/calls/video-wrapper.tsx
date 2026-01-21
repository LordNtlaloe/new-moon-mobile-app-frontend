import useUser from '@/context/user-context/hook';
import {
    useAppGlobalStoreValue
} from '@/contexts/AppContext';
import { useCustomTheme } from '@/theme';
import {
    logToConsole,
    StreamVideo,
    StreamVideoClient
} from '@stream-io/video-react-native-sdk';
import Constants from 'expo-constants';
import React, { PropsWithChildren, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

const STREAM_API_KEY = process.env.EXPO_PUBLIC_STREAM_VIDEO_API_KEY;

export const VideoWrapper = ({ children }: PropsWithChildren<{}>) => {
    const themeMode = useAppGlobalStoreValue((store) => store.themeMode);
    const customTheme = useCustomTheme(themeMode);
    const { currentUser, authToken } = useUser();

    const [videoClient, setVideoClient] = useState<StreamVideoClient | undefined>(
        undefined,
    );

    const user = useMemo(
        () => ({
            id: currentUser?.id || '',
            name: currentUser?.firstName || 'User',
        }),
        [currentUser],
    );

    useEffect(() => {
        let _videoClient: StreamVideoClient | undefined;
        let unsubscribeCallRejected: (() => void) | undefined;

        const run = async () => {
            if (!STREAM_API_KEY || !user.id || !authToken) {
                console.log('Skipping Stream Video - missing requirements', {
                    hasApiKey: !!STREAM_API_KEY,
                    hasUserId: !!user.id,
                    hasAuthToken: !!authToken
                });
                setVideoClient(undefined);
                return;
            }

            try {
                // Get Stream token from backend
                const getStreamToken = async (): Promise<string> => {
                    try {
                        const apiUrl = Constants.expoConfig?.extra?.apiUrl || 
                                      process.env.EXPO_PUBLIC_API_URL || 
                                      'http://localhost:3000';

                        console.log('Fetching Stream token from backend...');

                        const response = await fetch(`${apiUrl}/api/stream/token`, {
                            method: 'GET',
                            headers: {
                                'Authorization': `Bearer ${authToken}`,
                                'Content-Type': 'application/json',
                            },
                        });

                        if (!response.ok) {
                            const errorData = await response.json().catch(() => ({}));
                            throw new Error(
                                errorData.error?.message || 
                                `HTTP ${response.status}: Failed to get Stream token`
                            );
                        }

                        const data = await response.json();

                        if (!data.success || !data.payload?.token) {
                            throw new Error('Invalid response from Stream token endpoint');
                        }

                        console.log('✅ Stream token received successfully');
                        return data.payload.token;
                    } catch (error: any) {
                        console.error('❌ Error getting Stream token:', error.message);
                        throw error;
                    }
                };

                const token = await getStreamToken();
                const tokenProvider = async () => await getStreamToken();

                _videoClient = StreamVideoClient.getOrCreateInstance({
                    apiKey: STREAM_API_KEY,
                    user,
                    token,
                    tokenProvider,
                    options: {
                        logLevel: 'info',
                        logger: (level, message, ...args) => {
                            if (
                                message.startsWith('[Dispatcher]') &&
                                /audioLevelChanged|dominantSpeakerChanged/.test(message)
                            ) {
                                return;
                            }
                            logToConsole(level, message, ...args);
                        },
                    },
                });

                unsubscribeCallRejected = _videoClient?.on(
                    'call.rejected',
                    async (event) => {
                        const isCallCreatedByMe =
                            event.call.created_by.id === _videoClient?.state.connectedUser?.id;
                        const calleeName = event.user.name ?? event.user.id;
                        const isCalleeBusy = isCallCreatedByMe && event.reason === 'busy';

                        if (isCalleeBusy) {
                            Alert.alert('Call rejected', `User: ${calleeName} is busy.`);
                        }
                    },
                );

                setVideoClient(_videoClient);
                console.log('✅ Stream Video client created successfully');
            } catch (error: any) {
                console.error('❌ Error creating video client:', error.message);
                setVideoClient(undefined);
            }
        };

        run();

        return () => {
            unsubscribeCallRejected?.();
            _videoClient?.disconnectUser();
            setVideoClient(undefined);
        };
    }, [user.id, user.name, authToken]);

    if (!videoClient) {
        return <>{children}</>;
    }

    return (
        <StreamVideo
            client={videoClient}
            style={customTheme}
        >
            {children}
        </StreamVideo>
    );
};