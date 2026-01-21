import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface UserStatsCardProps {
    title: string;
    value: number;
    icon: string;
    color: string;
    trend?: 'up' | 'down' | 'stable';
    change?: string;
}

const UserStatsCard: React.FC<UserStatsCardProps> = ({ title, value, icon, color, trend, change }) => {
    const formatNumber = (num: number): string => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    return (
        <View style={styles.container}>
            <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
                <Ionicons name={icon as any} size={24} color={color} />
            </View>
            <Text style={styles.value}>{formatNumber(value)}</Text>
            <Text style={styles.title}>{title}</Text>
            {trend && change && (
                <View style={styles.trendContainer}>
                    <Ionicons
                        name={trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'remove'}
                        size={14}
                        color={trend === 'up' ? '#10b981' : trend === 'down' ? '#ef4444' : '#6b7280'}
                    />
                    <Text style={[
                        styles.trendText,
                        { color: trend === 'up' ? '#10b981' : trend === 'down' ? '#ef4444' : '#6b7280' }
                    ]}>
                        {change}
                    </Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    value: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 4,
    },
    title: {
        fontSize: 14,
        color: '#6b7280',
        textAlign: 'center',
        marginBottom: 8,
    },
    trendContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    trendText: {
        fontSize: 12,
        marginLeft: 4,
    },
});

export default UserStatsCard;