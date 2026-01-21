// @/app/(admin)/sessions/_layout.tsx
import { useI18n } from '@stream-io/video-react-native-sdk';
import { Stack } from 'expo-router';
import React from 'react';

export default function AdminSessionsLayout() {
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
            {/* Main sessions list */}
            <Stack.Screen
                name="index"
                options={{
                    title: t('Admin - All Sessions'),
                    headerBackVisible: false,
                }}
            />
            
            {/* IMPORTANT: All static routes MUST come BEFORE dynamic routes */}
            <Stack.Screen
                name="create-meeting"
                options={{
                    title: t('Create Meeting'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="create-audio-room"
                options={{
                    title: t('Create Audio Room'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="create-live-stream"
                options={{
                    title: t('Create Livestream'),
                    presentation: 'modal',
                }}
            />
            
            {/* Dynamic route MUST be last - it acts as a catch-all */}
            <Stack.Screen
                name="[id]"
                options={{
                    headerShown: false,
                }}
            />
        </Stack>
    );
}