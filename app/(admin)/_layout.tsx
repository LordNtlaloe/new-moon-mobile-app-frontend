// app/(admin)/_layout.tsx
import useUser from '@/context/user-context/hook';
import { Redirect, Stack } from 'expo-router';
import React from 'react';

export default function AdminLayout() {
  const { currentUser, isLoading } = useUser();

  if (isLoading) {
    return null;
  }

  if (!currentUser) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  if (currentUser.role !== 'ADMIN') {
    switch (currentUser.role) {
      case 'TRAINER':
        return <Redirect href="/(trainer)" />;
      case 'CLIENT':
        return <Redirect href="/(client)" />;
      default:
        return <Redirect href="/(auth)/sign-in" />;
    }
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="users/index" />
      <Stack.Screen name="users/[id]" />
      <Stack.Screen name='sessions/index' />
    </Stack>
  );
}