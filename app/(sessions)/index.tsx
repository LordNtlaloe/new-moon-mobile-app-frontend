import * as React from 'react';
import { useEffect } from 'react';
import { Redirect } from 'expo-router';

import PushNotificationIOS from '@react-native-community/push-notification-ios';
import {
    isPushNotificationiOSStreamVideoEvent,
    onPushNotificationiOSStreamVideoEvent,
    StreamTheme,
} from '@stream-io/video-react-native-sdk';
import { useAppGlobalStoreValue, useAppGlobalStoreSetState } from '@/contexts/AppContext';
import { useDeepLinkEffect, deeplinkCallId$ } from '@/hooks/useDeepLinkEffect';
import { useSyncPermissions } from '@/hooks/useSyncPermissions';
import LoginScreen from '@/screens/login-screen';
import { StaticNavigationService } from '@/utils/static-navigation-utils';


export default function Index() {
    const appMode = useAppGlobalStoreValue((store) => store.appMode);
    const userId = useAppGlobalStoreValue((store) => store.userId);
    const userImageUrl = useAppGlobalStoreValue((store) => store.userImageUrl);
    const userName = useAppGlobalStoreValue((store) => store.userName);
    const setState = useAppGlobalStoreSetState();

    useDeepLinkEffect();
    useSyncPermissions();

    useEffect(() => {
        PushNotificationIOS.addEventListener('notification', (notification) => {
            if (isPushNotificationiOSStreamVideoEvent(notification)) {
                onPushNotificationiOSStreamVideoEvent(notification);
            }
        });
        return () => {
            PushNotificationIOS.removeEventListener('notification');
        };
    }, []);

    useEffect(() => {
        const subscription = deeplinkCallId$.subscribe((prontoCallId) => {
            if (prontoCallId) {
                setState({ appMode: 'Meeting' });
            }
        });

        return () => subscription.unsubscribe();
    }, [setState]);

    useEffect(() => {
        if (userId && userImageUrl) {
            StaticNavigationService.authenticationInfo = {
                userId,
                userName,
                userImageUrl,
            };
        }
    }, [userId, userName, userImageUrl]);

    // If not authenticated, show login screen
    if (!(userId && userImageUrl && userName)) {
        return (
            <StreamTheme>
                <LoginScreen />
            </StreamTheme>
        );
    }

    // Redirect based on app mode
    switch (appMode) {
        case 'Meeting':
            return <Redirect href="/meeting" />;
        case 'Call':
            return <Redirect href="/call" />;
        case 'Audio-Room':
            return <Redirect href="/audio-room" />;
        case 'LiveStream':
            return <Redirect href="/live-stream" />;
        case 'None':
        default:
            return <Redirect href="/choose-mode" />;
    }
}