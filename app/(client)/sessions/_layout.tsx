// @/app/(client)/sessions/_layout.tsx
import { useI18n } from '@stream-io/video-react-native-sdk';
import { Stack } from 'expo-router';
import React from 'react';

export default function ClientSessionsLayout() {
    const { t } = useI18n();

    return (
        <Stack
            screenOptions={{
                headerShown: true,
                headerStyle: {
                    backgroundColor: '#1976D2',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    title: t('Available Sessions'),
                    headerBackVisible: false,
                }}
            />
            <Stack.Screen
                name="join"
                options={{
                    title: t('Join Session'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="[sessionId]/meeting"
                options={{
                    title: t('Meeting'),
                    headerShown: false,
                }}
            />
            <Stack.Screen
                name="[sessionId]/audio-room"
                options={{
                    title: t('Audio Room'),
                    headerShown: false,
                }}
            />
            <Stack.Screen
                name="[sessionId]/livestream"
                options={{
                    title: t('Livestream'),
                    headerShown: false,
                }}
            />
        </Stack>
    );
}