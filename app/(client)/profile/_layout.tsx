import { Stack } from 'expo-router';
import React from 'react';

export default function ProfileLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    title: 'Profile',
                }}
            />
            <Stack.Screen
                name="edit-profile"
                options={{
                    title: 'Edit Profile Picture',
                    presentation: 'card',
                }}
            />
            <Stack.Screen
                name="personal-data"
                options={{
                    title: 'Personal Data',
                    presentation: 'card',
                }}
            />
        </Stack>
    );
}