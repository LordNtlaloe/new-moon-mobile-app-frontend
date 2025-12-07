import { MembershipProvider } from '@/context/membership-context/context';
import { MembershipPlansProvider } from '@/context/membership-plan-context/context';
import { UserProvider } from '@/context/user-context/context';
import { WorkoutProvider } from '@/context/workout-context/context'; // Add this
import { AppGlobalContextProvider } from '@/contexts/AppContext';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';


class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Layout Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
            Something went wrong
          </Text>
          <Text style={{ textAlign: 'center', color: '#666' }}>
            {this.state.error?.message}
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AppGlobalContextProvider>
            <UserProvider>
              <WorkoutProvider> {/* Add this */}
                <MembershipProvider>
                  <MembershipPlansProvider>
                    <Stack screenOptions={{ headerShown: false }} />
                    <StatusBar style="auto" />
                  </MembershipPlansProvider>
                </MembershipProvider >
              </WorkoutProvider> {/* Add this */}
            </UserProvider>
          </AppGlobalContextProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}