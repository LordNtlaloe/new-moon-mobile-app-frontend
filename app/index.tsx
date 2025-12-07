// app/index.tsx
import useUser from '@/context/user-context/hook';
import { Redirect } from 'expo-router';
import React from 'react';

export default function Index() {
    const { currentUser, isLoading } = useUser();

    if (isLoading) {
        return null; // Or a loading screen
    }

    if (!currentUser) {
        // return <Redirect href="/onboarding" />;
        return
    }

    // Redirect based on user role
    switch (currentUser.role) {
        case 'ADMIN':
            return <Redirect href="/(admin)" />;
        case 'TRAINER':
            return <Redirect href="/(trainer)" />;
        case 'CLIENT':
        default:
            return <Redirect href="/(client)" />;
    }
}