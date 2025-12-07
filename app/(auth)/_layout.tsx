// app/(auth)/_layout.tsx
import useUser from '@/context/user-context/hook';
import { Redirect, Stack } from 'expo-router';
import React from 'react';

export default function AuthRoutesLayout() {
  const { currentUser } = useUser();

  // Redirect if user is already authenticated
  if (currentUser) {
    return <Redirect href={'/'} />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}