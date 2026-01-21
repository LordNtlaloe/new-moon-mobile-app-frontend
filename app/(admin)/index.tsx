// app/(admin)/index.tsx
import { useDashboard } from '@/context/dashboard-context/context';
import useUser from '@/context/user-context/hook';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function AdminDashboard() {
  const router = useRouter();
  const { currentUser, logout } = useUser();
  const { state, actions } = useDashboard();
  const [exporting, setExporting] = useState(false);

  // Handle logout
  const handleLogout = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await logout();
      router.replace('/(auth)/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await actions.refreshDashboard();
  };

  // Handle export
  const handleExport = async (format: 'csv' | 'json') => {
    try {
      setExporting(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const data = await actions.exportDashboardData(format);
      console.log(`Exported data in ${format} format:`, data);
      Alert.alert('Export Successful', `Data exported successfully in ${format.toUpperCase()} format.`);
    } catch (error: any) {
      console.error('Export error:', error);
      Alert.alert('Export Failed', error.message || 'Failed to export data. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  // Format numbers for display
  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Format timestamp
  const formatTimeAgo = (timestamp: Date): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 60000); // minutes

    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    if (diff < 10080) return `${Math.floor(diff / 1440)}d ago`;
    return `${Math.floor(diff / 10080)}w ago`;
  };

  // Get activity icon
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_registration': return 'person-add';
      case 'client_created': return 'person';
      case 'measurement_logged': return 'analytics';
      case 'goal_achieved': return 'trophy';
      case 'staff_assigned': return 'people';
      default: return 'notifications';
    }
  };

  // Get activity color
  const getActivityColor = (type: string) => {
    switch (type) {
      case 'user_registration': return '#8b5cf6';
      case 'client_created': return '#10b981';
      case 'measurement_logged': return '#3b82f6';
      case 'goal_achieved': return '#f59e0b';
      case 'staff_assigned': return '#ec4899';
      default: return '#6b7280';
    }
  };

  // Quick stats from dynamic data
  const quickStats = state.stats ? [
    {
      label: 'Total Users',
      value: formatNumber(state.stats.overview.totalUsers),
      icon: 'people',
      color: '#8b5cf6',
      trend: state.stats.overview.userGrowthRate > 0 ? 'up' : 'down' as const,
      change: `${state.stats.overview.userGrowthRate > 0 ? '+' : ''}${state.stats.overview.userGrowthRate.toFixed(1)}%`,
    },
    {
      label: 'Active Clients',
      value: formatNumber(state.stats.overview.activeUsers),
      icon: 'person',
      color: '#10b981',
      trend: 'up' as const,
      change: '+12%', // This would come from API in a real scenario
    },
    {
      label: 'Total Trainers',
      value: formatNumber(state.stats.overview.totalStaff),
      icon: 'fitness',
      color: '#f59e0b',
      trend: 'stable' as const,
      change: '0%',
    },
    {
      label: 'New This Month',
      value: formatNumber(state.stats.overview.newUsersThisMonth),
      icon: 'trending-up',
      color: '#ef4444',
      trend: 'up' as const,
      change: '+8%', // This would come from API in a real scenario
    },
  ] : [];

  // Admin features
  // In your app/(admin)/index.tsx, find the adminFeatures array and update it:
  const adminFeatures = [
    {
      title: 'User Management',
      description: 'Manage all users, trainers, and clients',
      icon: 'people',
      onPress: () => {
        // Remove the Alert and add navigation:
        router.push('/(admin)/users');
      },
    },
    {
      title: 'Client Analytics',
      description: 'View detailed client statistics and progress',
      icon: 'analytics',
      onPress: () => {
        Alert.alert('Coming Soon', 'Client Analytics feature coming soon!');
      },
    },
    {
      title: 'Trainer Management',
      description: 'Manage trainers and their assigned clients',
      icon: 'fitness',
      onPress: () => {
        Alert.alert('Coming Soon', 'Trainer Management feature coming soon!');
      },
    },
    {
      title: 'System Settings',
      description: 'Configure system settings and preferences',
      icon: 'settings',
      onPress: () => {
        Alert.alert('Coming Soon', 'System Settings feature coming soon!');
      },
    },
    {
      title: 'Session Management',
      description: 'Testing To See If I Can Access Sessions',
      icon: 'calendar',
      onPress: () => {
        // Remove the Alert and add navigation:
        router.push('/(admin)/sessions');
      },
    },
  ];

  // Show loading state
  if (state.loading && !state.stats) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8b5cf6" />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#8b5cf6', '#7c3aed']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.adminName}>
              {currentUser?.firstName} {currentUser?.lastName}
            </Text>
            <Text style={styles.adminRole}>System Administrator</Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.exportButton}
              onPress={() => handleExport('csv')}
              disabled={exporting}
            >
              <Ionicons name="download-outline" size={20} color="#fff" />
              <Text style={styles.exportButtonText}>
                {exporting ? 'Exporting...' : 'Export'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Timeframe Selector */}
        <View style={styles.timeframeSelector}>
          {['daily', 'weekly', 'monthly', 'yearly'].map((timeframeOption) => (
            <TouchableOpacity
              key={timeframeOption}
              style={[
                styles.timeframeButton,
                state.timeframe === timeframeOption && styles.timeframeButtonActive,
              ]}
              onPress={() => actions.setTimeframe(timeframeOption as any)}
            >
              <Text style={[
                styles.timeframeButtonText,
                state.timeframe === timeframeOption && styles.timeframeButtonTextActive,
              ]}>
                {timeframeOption.charAt(0).toUpperCase() + timeframeOption.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      {/* Dashboard Content */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={state.refreshing}
            onRefresh={handleRefresh}
            colors={['#8b5cf6']}
            tintColor="#8b5cf6"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Stats Grid */}
        <View style={styles.quickStats}>
          <Text style={styles.sectionTitle}>Platform Overview</Text>
          <View style={styles.statsGrid}>
            {quickStats.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: `${stat.color}20` }]}>
                  <Ionicons name={stat.icon as any} size={20} color={stat.color} />
                </View>
                <Text style={styles.statNumber}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
                <View style={styles.statTrend}>
                  <Ionicons
                    name={stat.trend === 'up' ? 'trending-up' : stat.trend === 'down' ? 'trending-down' : 'remove'}
                    size={12}
                    color={stat.trend === 'up' ? '#10b981' : stat.trend === 'down' ? '#ef4444' : '#6b7280'}
                  />
                  <Text style={[
                    styles.statChange,
                    { color: stat.trend === 'up' ? '#10b981' : stat.trend === 'down' ? '#ef4444' : '#6b7280' }
                  ]}>
                    {stat.change}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* KPI Cards */}
        {state.stats?.kpis && state.stats.kpis.length > 0 && (
          <View style={styles.kpiSection}>
            <Text style={styles.sectionTitle}>Key Performance Indicators</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.kpiScroll}>
              {state.stats.kpis.map((kpi, index) => {
                const progress = (kpi.value / kpi.target) * 100;
                const progressColor = progress >= 100 ? '#10b981' : progress >= 75 ? '#f59e0b' : '#ef4444';

                return (
                  <View key={index} style={styles.kpiCard}>
                    <View style={styles.kpiHeader}>
                      <Text style={styles.kpiTitle}>{kpi.name}</Text>
                      <View style={styles.kpiTrend}>
                        <Ionicons
                          name={kpi.trend === 'up' ? 'caret-up' : kpi.trend === 'down' ? 'caret-down' : 'remove'}
                          size={14}
                          color={kpi.trend === 'up' ? '#10b981' : kpi.trend === 'down' ? '#ef4444' : '#6b7280'}
                        />
                        <Text style={[
                          styles.kpiChange,
                          { color: kpi.trend === 'up' ? '#10b981' : kpi.trend === 'down' ? '#ef4444' : '#6b7280' }
                        ]}>
                          {kpi.change > 0 ? '+' : ''}{kpi.change}%
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.kpiValue}>
                      {kpi.value.toFixed(1)}{kpi.unit}
                    </Text>
                    <Text style={styles.kpiTarget}>Target: {kpi.target}{kpi.unit}</Text>
                    <View style={styles.kpiProgressBar}>
                      <View style={[styles.kpiProgressFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: progressColor }]} />
                    </View>
                    <Text style={styles.kpiProgressText}>{progress.toFixed(1)}% of target</Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Admin Tools */}
        <Text style={styles.sectionTitle}>Admin Tools</Text>
        {adminFeatures.map((feature, index) => (
          <TouchableOpacity
            key={index}
            style={styles.featureCard}
            onPress={feature.onPress}
          >
            <View style={[styles.featureIcon, { backgroundColor: '#f3f4f6' }]}>
              <Ionicons name={feature.icon as any} size={24} color="#4b5563" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
        ))}

        {/* Recent Activity */}
        {state.stats?.recentActivities && state.stats.recentActivities.length > 0 && (
          <View style={styles.recentActivity}>
            <View style={styles.activityHeader}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              <TouchableOpacity>
                <Text style={styles.viewAll}>View All →</Text>
              </TouchableOpacity>
            </View>
            {state.stats.recentActivities.slice(0, 5).map((activity, index) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={[styles.activityIcon, { backgroundColor: `${getActivityColor(activity.type)}20` }]}>
                  <Ionicons name={getActivityIcon(activity.type) as any} size={16} color={getActivityColor(activity.type)} />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>{activity.description}</Text>
                  <Text style={styles.activityDetails}>
                    {activity.clientName || activity.staffName || 'System'}
                  </Text>
                </View>
                <Text style={styles.activityTime}>{formatTimeAgo(activity.timestamp)}</Text>
              </View>
            ))}
          </View>
        )}

        {/* User Distribution */}
        {state.stats?.users && (
          <View style={styles.distributionSection}>
            <Text style={styles.sectionTitle}>User Distribution</Text>
            <View style={styles.distributionGrid}>
              <View style={styles.distributionCard}>
                <Text style={styles.distributionTitle}>By Role</Text>
                <View style={styles.distributionItem}>
                  <View style={styles.roleDot} />
                  <Text style={styles.distributionLabel}>Clients</Text>
                  <Text style={styles.distributionValue}>
                    {state.stats.users.byRole.client}
                  </Text>
                </View>
                <View style={styles.distributionItem}>
                  <View style={[styles.roleDot, { backgroundColor: '#f59e0b' }]} />
                  <Text style={styles.distributionLabel}>Trainers</Text>
                  <Text style={styles.distributionValue}>
                    {state.stats.users.byRole.trainer}
                  </Text>
                </View>
                <View style={styles.distributionItem}>
                  <View style={[styles.roleDot, { backgroundColor: '#8b5cf6' }]} />
                  <Text style={styles.distributionLabel}>Admins</Text>
                  <Text style={styles.distributionValue}>
                    {state.stats.users.byRole.admin}
                  </Text>
                </View>
              </View>

              <View style={styles.distributionCard}>
                <Text style={styles.distributionTitle}>By Gender</Text>
                <View style={styles.distributionItem}>
                  <View style={[styles.genderDot, { backgroundColor: '#3b82f6' }]} />
                  <Text style={styles.distributionLabel}>Male</Text>
                  <Text style={styles.distributionValue}>
                    {state.stats.users.byGender.male}
                  </Text>
                </View>
                <View style={styles.distributionItem}>
                  <View style={[styles.genderDot, { backgroundColor: '#ec4899' }]} />
                  <Text style={styles.distributionLabel}>Female</Text>
                  <Text style={styles.distributionValue}>
                    {state.stats.users.byGender.female}
                  </Text>
                </View>
                <View style={styles.distributionItem}>
                  <View style={[styles.genderDot, { backgroundColor: '#6b7280' }]} />
                  <Text style={styles.distributionLabel}>Other</Text>
                  <Text style={styles.distributionValue}>
                    {state.stats.users.byGender.other}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Administrator Profile */}
        <View style={styles.userInfoCard}>
          <Text style={styles.sectionTitle}>Administrator Profile</Text>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Name:</Text>
            <Text style={styles.profileValue}>
              {currentUser?.firstName} {currentUser?.lastName}
            </Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Email:</Text>
            <Text style={styles.profileValue}>{currentUser?.email}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Role:</Text>
            <Text style={styles.profileValue}>{currentUser?.role}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>User ID:</Text>
            <Text style={[styles.profileValue, styles.profileId]}>{currentUser?.id}</Text>
          </View>
        </View>

        {/* Error Display */}
        {state.error && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={24} color="#ef4444" />
            <Text style={styles.errorText}>{state.error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => actions.fetchDashboardStats()}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fff" />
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  userInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: '#e9d5ff',
    marginBottom: 4,
  },
  adminName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  adminRole: {
    fontSize: 14,
    color: '#d8b4fe',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 6,
  },
  timeframeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 4,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  timeframeButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  timeframeButtonText: {
    fontSize: 13,
    color: '#e9d5ff',
  },
  timeframeButtonTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  quickStats: {
    padding: 20,
    paddingBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    width: '48%',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  statTrend: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statChange: {
    fontSize: 12,
    marginLeft: 4,
  },
  kpiSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  kpiScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  kpiCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    width: 200,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  kpiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  kpiTitle: {
    fontSize: 14,
    color: '#4b5563',
    fontWeight: '500',
  },
  kpiTrend: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  kpiChange: {
    fontSize: 12,
    marginLeft: 2,
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  kpiTarget: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  kpiProgressBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  kpiProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  kpiProgressText: {
    fontSize: 12,
    color: '#6b7280',
  },
  featureCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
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
  recentActivity: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAll: {
    fontSize: 14,
    color: '#8b5cf6',
    fontWeight: '500',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 2,
  },
  activityDetails: {
    fontSize: 12,
    color: '#6b7280',
  },
  activityTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginLeft: 8,
  },
  distributionSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  distributionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  distributionCard: {
    backgroundColor: '#ffffff',
    width: '48%',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  distributionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  distributionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  roleDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10b981',
  },
  genderDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  distributionLabel: {
    flex: 1,
    fontSize: 14,
    color: '#4b5563',
    marginLeft: 8,
  },
  distributionValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  userInfoCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  profileLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  profileValue: {
    fontSize: 14,
    color: '#1f2937',
  },
  profileId: {
    fontSize: 12,
    color: '#9ca3af',
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#991b1b',
    marginLeft: 12,
    marginRight: 16,
  },
  retryButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginBottom: 30,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});