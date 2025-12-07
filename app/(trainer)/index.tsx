// app/(trainer)/index.tsx
import useUser from '@/context/user-context/hook';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';

export default function TrainerDashboard() {
    const { currentUser, logout } = useUser();
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await logout();
            router.replace('/(auth)/sign-in');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const features = [
        {
            title: 'My Clients',
            description: 'Manage your client list and progress',
            onPress: () => console.log('Navigate to clients'),
        },
        {
            title: 'Workout Plans',
            description: 'Create and manage workout programs',
            onPress: () => console.log('Navigate to workout plans'),
        },
        {
            title: 'Session Schedule',
            description: 'View and manage training sessions',
            onPress: () => console.log('Navigate to schedule'),
        },
        {
            title: 'Progress Reports',
            description: 'Track client progress and analytics',
            onPress: () => console.log('Navigate to reports'),
        },
    ];

    const upcomingSessions = [
        { id: 1, client: 'John Doe', time: '10:00 AM', type: 'PT Session' },
        { id: 2, client: 'Jane Smith', time: '2:00 PM', type: 'Consultation' },
        { id: 3, client: 'Mike Johnson', time: '4:30 PM', type: 'PT Session' },
    ];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>
                    Hello, {currentUser?.firstName}!
                </Text>
                <Text style={styles.roleText}>Trainer Dashboard</Text>
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>24</Text>
                        <Text style={styles.statLabel}>Clients</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>8</Text>
                        <Text style={styles.statLabel}>Today</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>96%</Text>
                        <Text style={styles.statLabel}>Rating</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Today's Schedule</Text>
                    {upcomingSessions.map((session) => (
                        <View key={session.id} style={styles.sessionCard}>
                            <View style={styles.sessionInfo}>
                                <Text style={styles.sessionClient}>{session.client}</Text>
                                <Text style={styles.sessionType}>{session.type}</Text>
                            </View>
                            <Text style={styles.sessionTime}>{session.time}</Text>
                        </View>
                    ))}
                </View>

                <Text style={styles.sectionTitle}>Quick Actions</Text>

                {features.map((feature, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.featureCard}
                        onPress={feature.onPress}
                    >
                        <View style={styles.featureContent}>
                            <Text style={styles.featureTitle}>{feature.title}</Text>
                            <Text style={styles.featureDescription}>{feature.description}</Text>
                        </View>
                        <Text style={styles.arrow}>→</Text>
                    </TouchableOpacity>
                ))}

                <View style={styles.userInfo}>
                    <Text style={styles.infoTitle}>Trainer Profile</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Name:</Text>
                        <Text style={styles.infoValue}>
                            {currentUser?.firstName} {currentUser?.lastName}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Email:</Text>
                        <Text style={styles.infoValue}>{currentUser?.email}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Role:</Text>
                        <Text style={styles.infoValue}>{currentUser?.role}</Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutButtonText}>Sign Out</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        backgroundColor: '#10b981',
        padding: 24,
        paddingTop: 60,
        paddingBottom: 20,
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 4,
    },
    roleText: {
        fontSize: 16,
        color: '#d1fae5',
    },
    content: {
        flex: 1,
        padding: 16,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    statCard: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        flex: 1,
        marginHorizontal: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statNumber: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    statLabel: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 4,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 16,
    },
    sessionCard: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    sessionInfo: {
        flex: 1,
    },
    sessionClient: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4,
    },
    sessionType: {
        fontSize: 14,
        color: '#6b7280',
    },
    sessionTime: {
        fontSize: 14,
        fontWeight: '600',
        color: '#10b981',
    },
    featureCard: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    featureContent: {
        flex: 1,
    },
    featureTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 4,
    },
    featureDescription: {
        fontSize: 14,
        color: '#6b7280',
    },
    arrow: {
        fontSize: 18,
        color: '#10b981',
        fontWeight: 'bold',
    },
    userInfo: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 12,
        marginTop: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    infoLabel: {
        fontSize: 14,
        color: '#6b7280',
        fontWeight: '500',
    },
    infoValue: {
        fontSize: 14,
        color: '#1f2937',
    },
    logoutButton: {
        backgroundColor: '#ef4444',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 30,
    },
    logoutButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
});