import { Stack } from 'expo-router';
import React from 'react';

export default function WorkoutsLayout() {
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
                    title: 'Workouts',
                }}
            />
            <Stack.Screen
                name="[id]"
                options={{
                    title: 'List Of Workouts',
                    presentation: 'card',
                }}
            />
        </Stack>
    );
}