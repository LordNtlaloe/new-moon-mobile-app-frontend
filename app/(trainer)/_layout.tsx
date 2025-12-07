// app/(trainer)/_layout.tsx
import useUser from '@/context/user-context/hook';
import { Redirect, Stack } from 'expo-router';
import React from 'react';

export default function ClientLayout() {
  const { currentUser, isLoading } = useUser();

  if (isLoading) {
    return null; // Or loading screen
  }

  if (!currentUser) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  if (currentUser.role !== 'CLIENT') {
    // Redirect to appropriate role-based layout
    switch (currentUser.role) {
      case 'ADMIN':
        return <Redirect href="/(admin)" />;
      case 'TRAINER':
        return <Redirect href="/(trainer)" />;
      default:
        return <Redirect href="/(auth)/sign-in" />;
    }
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* Add other client screens */}
    </Stack>
  );
}