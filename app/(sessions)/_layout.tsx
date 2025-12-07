// app/_layout.tsx
import React from 'react';
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appTheme } from '@/theme';
import { AppGlobalContextProvider, useAppGlobalStoreSetState, useAppGlobalStoreValue } from '@/contexts/AppContext';
import { ChatWrapper } from '@/components/calls/chat-wrapper';
import { VideoWrapper } from '@/components/calls/video-wrapper';
import Toast from 'react-native-toast-message';
import { useCalls } from '@stream-io/video-react-native-sdk';

// Web-specific components (fallback for web)
const WebFallback = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
    <Text style={{ fontSize: 18, textAlign: 'center' }}>
      This app is designed for mobile devices. Please use Expo Go on iOS or Android.
    </Text>
  </View>
);

export default function RootLayout() {
  const { bottom } = useSafeAreaInsets();
  const themeMode = useAppGlobalStoreValue((store) => store.themeMode);
  const color =
    themeMode === 'light'
      ? appTheme.colors.static_white
      : appTheme.colors.primary;

  const containerStyle = {
    flex: 1,
    paddingBottom: bottom,
    backgroundColor: color,
  };

  // If on web, show fallback
  if (Platform.OS === 'web') {
    return (
      <AppGlobalContextProvider>
        <WebFallback />
      </AppGlobalContextProvider>
    );
  }

  return (
    <AppGlobalContextProvider>
      <GestureHandlerRootView style={containerStyle}>
        {/* Only load native-specific components on native platforms */}
        <NativeAppWrapper />
        <StatusBar style="auto" />
      </GestureHandlerRootView>
    </AppGlobalContextProvider>
  );
}

// Separate component for native-only features
const NativeAppWrapper = () => {
  const [isNativeReady, setIsNativeReady] = React.useState(false);

  React.useEffect(() => {
    // Check if we're in a proper native environment
    try {
      // Test if native modules are available
      if (Platform.OS !== 'web') {
        setIsNativeReady(true);
      }
    } catch (error) {
      console.warn('Native modules not available:', error);
      setIsNativeReady(false);
    }
  }, []);

  if (!isNativeReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      {/* Import native components dynamically to avoid web errors */}
      {Platform.OS !== 'web' && <NativeComponents />}
    </>
  );
};

// Dynamically import native components
const NativeComponents = () => {
  const [NativeVideoWrapper, setNativeVideoWrapper] = useState<any>(null);
  const [NativeChatWrapper, setNativeChatWrapper] = useState<any>(null);
  const [NativeToast, setNativeToast] = useState<any>(null);
  const [NativeRingingWatcher, setNativeRingingWatcher] = useState<any>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    // Dynamically import native components
    const loadNativeComponents = async () => {
      try {

        setNativeVideoWrapper(() => VideoWrapper);
        setNativeChatWrapper(() => ChatWrapper);
        setNativeToast(() => Toast);

        // Import and set up RingingWatcher separately
        const RingingWatcherComponent = () => {
          const setState = useAppGlobalStoreSetState();
          const calls = useCalls().filter((c: any) => c.ringing);
          const firstCall = calls[0];

          useEffect(() => {
            if (firstCall) {
              setState({ appMode: 'Call' });
            }
          }, [firstCall, setState]);

          return null;
        };
        setNativeRingingWatcher(() => RingingWatcherComponent);
      } catch (error) {
        console.error('Failed to load native components:', error);
      }
    };

    loadNativeComponents();
  }, []);

  if (!NativeVideoWrapper || !NativeChatWrapper || !NativeToast) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading native components...</Text>
      </View>
    );
  }

  return (
    <NativeVideoWrapper>
      <NativeRingingWatcher />
      <NativeChatWrapper>
        <Stack screenOptions={{ headerShown: false }} />
        <NativeToast />
      </NativeChatWrapper>
    </NativeVideoWrapper>
  );
};