// @/app/(admin)/sessions/[id]/_layout.tsx
import { Stack } from 'expo-router';
import React from 'react';

export default function SessionLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="index"
        options={{
          title: "Meeting"
        }}
      />
      <Stack.Screen
        name="audio-room"
        options={{
          title: "Audio Room"
        }}
      />
      <Stack.Screen
        name="livestream"
        options={{
          title: "Live Stream"
        }}
      />
    </Stack>
  );
}