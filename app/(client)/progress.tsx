// app/(client)/calendar.tsx
import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function CalendarScreen() {
    const [selectedDate, setSelectedDate] = useState(28);
    const [currentMonth, setCurrentMonth] = useState('December 2024');

    const getDaysInMonth = () => {
        const days = [];
        const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

        // Previous month days
        for (let i = 26; i <= 30; i++) {
            days.push({ day: i, currentMonth: false });
        }

        // Current month days
        for (let i = 1; i <= 31; i++) {
            days.push({ day: i, currentMonth: true });
        }

        // Next month days
        days.push({ day: 1, currentMonth: false });

        return { days, daysOfWeek };
    };

    const { days, daysOfWeek } = getDaysInMonth();

    const workouts = [
        {
            id: 1,
            name: 'High 56',
            time: '9:30 am',
            duration: '45 min',
            calories: 200,
            image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200'
        },
        {
            id: 2,
            name: 'Mobility',
            time: '2:00 pm',
            duration: '30 min',
            calories: 150,
            image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=200'
        }
    ];

    const navigateMonth = (direction: 'prev' | 'next') => {
        // Handle month navigation logic here
        console.log('Navigate', direction);
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#B8FF5C', '#F5F5F5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.3 }}
                style={styles.gradient}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Disana FItness</Text>
                    <TouchableOpacity style={styles.menuButton}>
                        <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Section Title */}
                    <Text style={styles.sectionTitle}>Select Date</Text>

                    {/* Calendar Card */}
                    <View style={styles.calendarCard}>
                        {/* Month Navigation */}
                        <View style={styles.monthHeader}>
                            <TouchableOpacity
                                onPress={() => navigateMonth('prev')}
                                style={styles.monthNavButton}
                            >
                                <Ionicons name="chevron-back" size={20} color="#fff" />
                            </TouchableOpacity>
                            <Text style={styles.monthText}>{currentMonth}</Text>
                            <TouchableOpacity
                                onPress={() => navigateMonth('next')}
                                style={styles.monthNavButton}
                            >
                                <Ionicons name="chevron-forward" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        {/* Days of Week */}
                        <View style={styles.daysOfWeekRow}>
                            {daysOfWeek.map((day, index) => (
                                <Text key={index} style={styles.dayOfWeekText}>
                                    {day}
                                </Text>
                            ))}
                        </View>

                        {/* Calendar Grid */}
                        <View style={styles.calendarGrid}>
                            {days.map((item, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={[
                                        styles.dateCell,
                                        selectedDate === item.day && item.currentMonth && styles.selectedDateCell
                                    ]}
                                    onPress={() => item.currentMonth && setSelectedDate(item.day)}
                                >
                                    <Text
                                        style={[
                                            styles.dateText,
                                            !item.currentMonth && styles.inactiveDateText,
                                            selectedDate === item.day && item.currentMonth && styles.selectedDateText
                                        ]}
                                    >
                                        {item.day}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Today's Schedule */}
                    <Text style={styles.todayText}>Today, 20 Dec</Text>

                    {/* Workout Cards */}
                    <View style={styles.workoutsContainer}>
                        {workouts.map((workout) => (
                            <TouchableOpacity
                                key={workout.id}
                                style={styles.workoutCard}
                                activeOpacity={0.8}
                            >
                                <Image
                                    source={{ uri: workout.image }}
                                    style={styles.workoutImage}
                                />
                                <View style={styles.workoutInfo}>
                                    <Text style={styles.workoutName}>{workout.name}</Text>
                                    <View style={styles.workoutDetails}>
                                        <View style={styles.workoutDetail}>
                                            <Ionicons name="time-outline" size={14} color="#9CA3AF" />
                                            <Text style={styles.workoutDetailText}>{workout.time}</Text>
                                        </View>
                                        <View style={styles.workoutDetail}>
                                            <Ionicons name="time" size={14} color="#9CA3AF" />
                                            <Text style={styles.workoutDetailText}>{workout.duration}</Text>
                                        </View>
                                        <View style={styles.workoutDetail}>
                                            <Ionicons name="flame" size={14} color="#9CA3AF" />
                                            <Text style={styles.workoutDetailText}>{workout.calories} kcal</Text>
                                        </View>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Bottom padding for nav */}
                    <View style={{ height: 100 }} />
                </ScrollView>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1F2937',
    },
    gradient: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
    },
    menuButton: {
        width: 40,
        height: 40,
    },
    scrollContent: {
        paddingHorizontal: 24,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 16,
    },
    calendarCard: {
        backgroundColor: '#2D3748',
        borderRadius: 20,
        padding: 20,
        marginBottom: 24,
    },
    monthHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    monthNavButton: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    monthText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
    },
    daysOfWeekRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 16,
    },
    dayOfWeekText: {
        fontSize: 11,
        color: '#9CA3AF',
        fontWeight: '600',
        width: (width - 88) / 7,
        textAlign: 'center',
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dateCell: {
        width: (width - 88) / 7,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    selectedDateCell: {
        backgroundColor: '#10B981',
        borderRadius: 22,
    },
    dateText: {
        fontSize: 15,
        color: '#fff',
        fontWeight: '500',
    },
    inactiveDateText: {
        color: '#6B7280',
    },
    selectedDateText: {
        color: '#000',
        fontWeight: '700',
    },
    todayText: {
        fontSize: 16,
        color: '#6B7280',
        marginBottom: 16,
        fontWeight: '500',
    },
    workoutsContainer: {
        gap: 12,
    },
    workoutCard: {
        flexDirection: 'row',
        backgroundColor: '#2D3748',
        borderRadius: 16,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 2,
    },
    workoutImage: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    workoutInfo: {
        flex: 1,
        marginLeft: 12,
        justifyContent: 'center',
    },
    workoutName: {
        fontSize: 17,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 8,
    },
    workoutDetails: {
        flexDirection: 'row',
        gap: 12,
    },
    workoutDetail: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    workoutDetailText: {
        fontSize: 12,
        color: '#9CA3AF',
    },
});