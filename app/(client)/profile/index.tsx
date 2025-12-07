// app/(client)/profile.tsx
import { Theme } from '@/constants/theme'; // Adjust import path
import useUser from '@/context/user-context/hook';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

// Extract theme values
const { colors, typography, fonts, spacing, borderRadius } = Theme;
const COLORS = colors.dark;

export default function ProfileScreen() {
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

    const personalInfoItems = [
        {
            icon: 'person-outline',
            label: 'Personal Data',
            onPress: () => router.push('/(client)/profile/personal-data')
        },
        {
            icon: 'card-outline',
            label: 'Payment Account',
            onPress: () => console.log('Navigate to Payment Account')
        },
        {
            icon: 'shield-checkmark-outline',
            label: 'Account Security',
            onPress: () => console.log('Navigate to Account Security')
        }
    ];

    const generalItems = [
        {
            icon: 'globe-outline',
            label: 'Language',
            onPress: () => console.log('Navigate to Language')
        },
        {
            icon: 'notifications-outline',
            label: 'Push Notification',
            onPress: () => console.log('Navigate to Push Notification')
        },
        {
            icon: 'trash-outline',
            label: 'Clear Cache',
            value: '88 MB',
            onPress: () => console.log('Clear Cache')
        }
    ];

    const aboutItems = [
        {
            icon: 'help-circle-outline',
            label: 'Help Center',
            onPress: () => console.log('Navigate to Help Center')
        },
        {
            icon: 'lock-closed-outline',
            label: 'Privacy & Policy',
            onPress: () => console.log('Navigate to Privacy & Policy')
        },
        {
            icon: 'information-circle-outline',
            label: 'About App',
            onPress: () => console.log('Navigate to About App')
        },
        {
            icon: 'document-text-outline',
            label: 'Term & Condition',
            onPress: () => console.log('Navigate to Term & Condition')
        }
    ];

    const MenuItem = ({
        icon,
        label,
        value,
        onPress
    }: {
        icon: string;
        label: string;
        value?: string;
        onPress: () => void;
    }) => (
        <TouchableOpacity
            style={styles.menuItem}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.menuItemLeft}>
                <View style={styles.iconContainer}>
                    <Ionicons name={icon as any} size={22} color={COLORS.primary} />
                </View>
                <Text style={styles.menuItemLabel}>{label}</Text>
            </View>
            <View style={styles.menuItemRight}>
                {value && <Text style={styles.menuItemValue}>{value}</Text>}
                <Ionicons name="chevron-forward" size={20} color={colors.zinc[400]} />
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[colors.zinc[950], colors.zinc[900]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.3 }}
                style={styles.gradient}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Profile Header */}
                    <TouchableOpacity
                        style={styles.profileHeader}
                        onPress={() => router.push('/(client)/profile/edit-profile')}
                        activeOpacity={0.8}
                    >
                        <View style={styles.avatarContainer}>
                            {currentUser?.avatar ? (
                                <Image
                                    source={{ uri: currentUser.avatar }}
                                    style={styles.avatar}
                                />
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <Text style={styles.avatarText}>
                                        {currentUser?.firstName?.[0]}{currentUser?.lastName?.[0]}
                                    </Text>
                                </View>
                            )}
                            <View style={styles.editAvatarBadge}>
                                <Ionicons name="camera" size={16} color="#fff" />
                            </View>
                        </View>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>
                                {currentUser?.firstName} {currentUser?.lastName}
                            </Text>
                            <Text style={styles.profileEmail}>
                                {currentUser?.email}
                            </Text>
                            <TouchableOpacity
                                style={styles.editProfileButton}
                                onPress={() => router.push('/(client)/profile/personal-data')}
                            >
                                <Text style={styles.editProfileText}>Edit Profile</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>

                    {/* Personal Info Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Personal Info</Text>
                        <View style={styles.menuCard}>
                            {personalInfoItems.map((item, index) => (
                                <React.Fragment key={index}>
                                    <MenuItem
                                        icon={item.icon}
                                        label={item.label}
                                        onPress={item.onPress}
                                    />
                                    {index < personalInfoItems.length - 1 && (
                                        <View style={styles.separator} />
                                    )}
                                </React.Fragment>
                            ))}
                        </View>
                    </View>

                    {/* General Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>General</Text>
                        <View style={styles.menuCard}>
                            {generalItems.map((item, index) => (
                                <React.Fragment key={index}>
                                    <MenuItem
                                        icon={item.icon}
                                        label={item.label}
                                        value={item.value}
                                        onPress={item.onPress}
                                    />
                                    {index < generalItems.length - 1 && (
                                        <View style={styles.separator} />
                                    )}
                                </React.Fragment>
                            ))}
                        </View>
                    </View>

                    {/* About Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>About</Text>
                        <View style={styles.menuCard}>
                            {aboutItems.map((item, index) => (
                                <React.Fragment key={index}>
                                    <MenuItem
                                        icon={item.icon}
                                        label={item.label}
                                        onPress={item.onPress}
                                    />
                                    {index < aboutItems.length - 1 && (
                                        <View style={styles.separator} />
                                    )}
                                </React.Fragment>
                            ))}
                        </View>
                    </View>

                    {/* Logout Button */}
                    <TouchableOpacity
                        style={styles.logoutButton}
                        onPress={handleLogout}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="log-out-outline" size={20} color={colors.semantic.error} />
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>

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
        backgroundColor: colors.zinc[950],
    },
    gradient: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: 60,
    },
    profileHeader: {
        flexDirection: "row",
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        paddingBottom: spacing.xl,
    },
    avatarContainer: {
        position: 'relative',
        marginRight: spacing.md,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: borderRadius.round,
        borderWidth: 2,
        borderColor: colors.red[500],
    },
    avatarPlaceholder: {
        width: 80,
        height: 80,
        borderRadius: borderRadius.round,
        backgroundColor: colors.red[500],
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.red[500],
    },
    avatarText: {
        fontSize: 28,
        fontWeight: typography.headline2.fontWeight,
        color: '#fff',
        fontFamily: fonts.sans,
    },
    editAvatarBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: colors.red[500],
        width: 28,
        height: 28,
        borderRadius: borderRadius.round,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.zinc[900],
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 24,
        fontWeight: typography.headline1.fontWeight,
        color: COLORS.text,
        marginBottom: spacing.xs,
        fontFamily: fonts.sans,
    },
    profileEmail: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[400],
        marginBottom: spacing.sm,
        fontFamily: fonts.sans,
    },
    editProfileButton: {
        alignSelf: 'flex-start',
        backgroundColor: colors.withOpacity(colors.red[500], 0.1),
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        borderWidth: 1,
        borderColor: colors.withOpacity(colors.red[500], 0.3),
    },
    editProfileText: {
        fontSize: typography.small.fontSize,
        fontWeight: typography.smallBold.fontWeight,
        color: COLORS.primary,
        fontFamily: fonts.sans,
    },
    section: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.lg,
    },
    sectionTitle: {
        fontSize: typography.caption.fontSize,
        fontWeight: typography.captionBold.fontWeight,
        color: colors.zinc[400],
        marginBottom: spacing.sm,
        fontFamily: fonts.sans,
    },
    menuCard: {
        backgroundColor: colors.zinc[800],
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.zinc[700],
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.md,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: borderRadius.sm,
        backgroundColor: colors.withOpacity(colors.red[500], 0.1),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.sm,
    },
    menuItemLabel: {
        fontSize: 15,
        fontWeight: typography.label.fontWeight,
        color: colors.white,
        fontFamily: fonts.sans,
    },
    menuItemRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    menuItemValue: {
        fontSize: typography.caption.fontSize,
        color: colors.zinc[400],
        fontFamily: fonts.sans,
    },
    separator: {
        height: 1,
        backgroundColor: colors.zinc[700],
        marginLeft: 68, // 40 (icon width) + 12 (margin right) + 16 (padding)
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: spacing.lg,
        backgroundColor: colors.zinc[800],
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
        gap: spacing.sm,
        borderWidth: 1,
        borderColor: colors.withOpacity(colors.red[500], 0.3),
    },
    logoutText: {
        fontSize: typography.button.fontSize,
        fontWeight: typography.button.fontWeight,
        color: colors.semantic.error,
        fontFamily: fonts.sans,
    },
});