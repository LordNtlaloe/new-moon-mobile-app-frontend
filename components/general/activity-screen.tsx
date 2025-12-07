// app/(client)/progress.tsx
import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';

const { width } = Dimensions.get('window');

export default function ProgressScreen() {
    const [activeTab, setActiveTab] = useState<'daily' | 'calendar'>('daily');

    const workoutData = [
        { day: 'Sun', height: 40 },
        { day: 'Mon', height: 80 },
        { day: 'Tue', height: 100 },
        { day: 'Wed', height: 60 },
        { day: 'Thu', height: 70 },
        { day: 'Fri', height: 85 },
        { day: 'Sat', height: 50 },
    ];

    const CircularProgress = ({
        value,
        max,
        size = 120,
        strokeWidth = 12
    }: {
        value: number;
        max: number;
        size?: number;
        strokeWidth?: number;
    }) => {
        const radius = (size - strokeWidth) / 2;
        const circumference = radius * 2 * Math.PI;
        const progress = (value / max) * circumference;

        return (
            <View style={{ width: size, height: size }}>
                <Svg width={size} height={size}>
                    {/* Background circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#E5E7EB"
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    {/* Progress circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#10B981"
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray={`${progress} ${circumference}`}
                        strokeLinecap="round"
                        rotation="-90"
                        origin={`${size / 2}, ${size / 2}`}
                    />
                </Svg>
                <View style={styles.circleCenter}>
                    <Text style={styles.circleValue}>{value}</Text>
                </View>
            </View>
        );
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
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Activity</Text>
                    <TouchableOpacity style={styles.menuButton}>
                        <Ionicons name="ellipsis-vertical" size={24} color="#000" />
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Tab Switcher */}
                    <View style={styles.tabContainer}>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'daily' && styles.tabActive]}
                            onPress={() => setActiveTab('daily')}
                        >
                            <Text style={[styles.tabText, activeTab === 'daily' && styles.tabTextActive]}>
                                Daily
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'calendar' && styles.tabActive]}
                            onPress={() => setActiveTab('calendar')}
                        >
                            <Text style={[styles.tabText, activeTab === 'calendar' && styles.tabTextActive]}>
                                Calender
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Stats Cards */}
                    <View style={styles.statsRow}>
                        <View style={styles.statCard}>
                            <View style={styles.statHeader}>
                                <Ionicons name="flame" size={20} color="#10B981" />
                                <Text style={styles.statLabel}>Calories</Text>
                            </View>
                            <Text style={styles.statValue}>1,372</Text>
                            <Text style={styles.statUnit}>kcal</Text>
                            <TouchableOpacity style={styles.statLink}>
                                <Text style={styles.statLinkText}>This week</Text>
                                <Ionicons name="chevron-forward" size={16} color="#6B7280" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.statCard}>
                            <View style={styles.statHeader}>
                                <Ionicons name="speedometer" size={20} color="#10B981" />
                                <Text style={styles.statLabel}>Weight</Text>
                            </View>
                            <Text style={styles.statValue}>73.8</Text>
                            <Text style={styles.statUnit}>kg</Text>
                            <TouchableOpacity style={styles.statLink}>
                                <Text style={styles.statLinkText}>This week</Text>
                                <Ionicons name="chevron-forward" size={16} color="#6B7280" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Workout Chart */}
                    <View style={styles.chartCard}>
                        <View style={styles.chartHeader}>
                            <View style={styles.chartTitleRow}>
                                <Ionicons name="time" size={20} color="#10B981" />
                                <Text style={styles.chartTitle}>Workout</Text>
                            </View>
                            <TouchableOpacity style={styles.weekSelector}>
                                <Text style={styles.weekText}>Week</Text>
                                <Ionicons name="chevron-down" size={16} color="#6B7280" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.chart}>
                            {workoutData.map((data, index) => (
                                <View key={index} style={styles.chartBarContainer}>
                                    <View style={styles.chartBar}>
                                        <View
                                            style={[
                                                styles.chartBarFill,
                                                {
                                                    height: `${data.height}%`,
                                                    backgroundColor: data.day === 'Tue' ? '#10B981' : '#E5E7EB'
                                                }
                                            ]}
                                        />
                                    </View>
                                    <Text style={styles.chartLabel}>{data.day}</Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Circular Progress Cards */}
                    <View style={styles.statsRow}>
                        <View style={styles.circularCard}>
                            <View style={styles.circularHeader}>
                                <Ionicons name="walk" size={18} color="#10B981" />
                                <Text style={styles.circularLabel}>Step (km)</Text>
                            </View>
                            <View style={styles.circularProgressContainer}>
                                <CircularProgress value={72} max={100} size={110} strokeWidth={10} />
                            </View>
                        </View>

                        <View style={styles.circularCard}>
                            <View style={styles.circularHeader}>
                                <Ionicons name="water" size={18} color="#10B981" />
                                <Text style={styles.circularLabel}>Water (cup)</Text>
                            </View>
                            <View style={styles.circularProgressContainer}>
                                <CircularProgress value={7} max={10} size={110} strokeWidth={10} />
                            </View>
                        </View>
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
        backgroundColor: '#F5F5F5',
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
        backgroundColor: '#fff',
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
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        padding: 4,
        marginBottom: 20,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    tabActive: {
        backgroundColor: '#fff',
    },
    tabText: {
        fontSize: 15,
        fontWeight: '500',
        color: '#6B7280',
    },
    tabTextActive: {
        color: '#10B981',
        fontWeight: '600',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    statLabel: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    statValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#000',
    },
    statUnit: {
        fontSize: 14,
        color: '#9CA3AF',
        marginBottom: 8,
    },
    statLink: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statLinkText: {
        fontSize: 13,
        color: '#6B7280',
    },
    chartCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    chartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    chartTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    chartTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    weekSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 8,
        backgroundColor: '#F9FAFB',
    },
    weekText: {
        fontSize: 13,
        color: '#6B7280',
    },
    chart: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 140,
    },
    chartBarContainer: {
        flex: 1,
        alignItems: 'center',
        gap: 8,
    },
    chartBar: {
        width: 32,
        height: 120,
        justifyContent: 'flex-end',
    },
    chartBarFill: {
        width: '100%',
        borderRadius: 8,
    },
    chartLabel: {
        fontSize: 11,
        color: '#9CA3AF',
    },
    circularCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    circularHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 16,
    },
    circularLabel: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    circularProgressContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    circleCenter: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    circleValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000',
    },
});