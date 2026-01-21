import { VideoWrapper } from "@/components/calls/video-wrapper";
import { DashboardProvider } from "@/context/dashboard-context/context";
import { MembershipProvider } from "@/context/membership-context/context";
import { UserProvider } from "@/context/user-context/context";
import { UserManagementProvider } from "@/context/user-management-context/context";
import { WorkoutProvider } from "@/context/workout-context/context";
import { AppGlobalContextProvider } from "@/contexts/AppContext";
import { Stack } from "expo-router";
import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppGlobalContextProvider>
          <UserProvider>
            <VideoWrapper>
              <WorkoutProvider>
                <MembershipProvider>
                  <DashboardProvider>
                    <UserManagementProvider>
                      <Stack screenOptions={{ headerShown: false }} />
                    </UserManagementProvider>
                  </DashboardProvider>
                </MembershipProvider>
              </WorkoutProvider>
            </VideoWrapper>
          </UserProvider>
        </AppGlobalContextProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}