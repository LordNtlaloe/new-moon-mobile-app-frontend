import useUser from '@/context/user-context/hook';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export default function ClientLayout() {
    const { currentUser, isLoading } = useUser();

    if (isLoading) {
        return null;
    }

    if (!currentUser) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    if (currentUser.role !== 'CLIENT') {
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
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 20,
                    left: 20,
                    right: 20,
                    backgroundColor: '#18181B',
                    borderRadius: 30,
                    height: 70,
                    paddingBottom: 10,
                    paddingTop: 10,
                    borderTopWidth: 0,
                    elevation: 8,
                    shadowColor: '#FFFFFF',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.3,
                    shadowRadius: 4,
                },
                tabBarActiveTintColor: '#FF0000',
                tabBarInactiveTintColor: '#6B7280',
                tabBarShowLabel: true,
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '500',
                    marginBottom: 0,
                },
                tabBarItemStyle: {
                    paddingVertical: 3,
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ focused, color }) => (
                        <View style={focused ? styles.activeTab : styles.inactiveTab}>
                            <Ionicons
                                name="home"
                                size={focused ? 20 : 18}
                                color={focused ? '#FF0000' : color}
                            />
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="workouts"
                options={{
                    title: 'Workouts',
                    tabBarIcon: ({ focused, color }) => (
                        <View style={focused ? styles.activeTab : styles.inactiveTab}>
                            <Ionicons
                                name="flash"
                                size={focused ? 20 : 18}
                                color={focused ? '#FF0000' : color}
                            />
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="progress"
                options={{
                    title: 'Progress',
                    tabBarIcon: ({ focused, color }) => (
                        <View style={focused ? styles.activeTab : styles.inactiveTab}>
                            <Ionicons
                                name="stats-chart"
                                size={focused ? 20 : 18}
                                color={focused ? '#FF0000' : color}
                            />
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ focused, color }) => (
                        <View style={focused ? styles.activeTab : styles.inactiveTab}>
                            <Ionicons
                                name="person"
                                size={focused ? 20 : 18}
                                color={focused ? '#FF0000' : color}
                            />
                        </View>
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    activeTab: {
        // backgroundColor: '#B8FF5C',
        width: 80,
        height: 50,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 0,
    },
    inactiveTab: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});