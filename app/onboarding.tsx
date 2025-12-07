// app/onboarding.tsx
import { Link } from 'expo-router';
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ImageBackground,
    TouchableOpacity,
    Dimensions,
    StatusBar,
} from 'react-native';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen() {
    return (
        <ImageBackground
            source={require('@/assets/images/onboarding-bg.jpg')}
            style={styles.background}
            resizeMode="cover"
        >
            <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

            {/* Main Content */}
            <View style={styles.container}>
                {/* Image takes up most of the screen */}
                <View style={styles.imageSection} />

                {/* Bottom Card with rounded top corners */}
                <View style={styles.bottomCard}>
                    {/* Progress Indicator */}
                    <View style={styles.progressContainer}>
                        <View style={styles.progressBar} />
                        <View style={[styles.progressBar, styles.progressInactive]} />
                        <View style={[styles.progressBar, styles.progressInactive]} />
                    </View>

                    {/* Text Content */}
                    <View style={styles.textContent}>
                        <Text style={styles.subtitle}>Wherever You Are</Text>
                        <Text style={styles.title}>Health Is Number One</Text>
                        <Text style={styles.description}>
                            There is no instant way to a healthy life
                        </Text>
                    </View>

                    {/* Get Started Button */}
                    <Link href="/(auth)/sign-in" asChild>
                        <TouchableOpacity style={styles.button}>
                            <Text style={styles.buttonText}>Get Started</Text>
                        </TouchableOpacity>
                    </Link>
                </View>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    container: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    imageSection: {
        flex: 1,
    },
    bottomCard: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: 30,
        paddingTop: 20,
        paddingBottom: 40,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: -3,
        },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 10,
    },
    progressContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginBottom: 25,
    },
    progressBar: {
        width: 40,
        height: 4,
        backgroundColor: '#1F2937',
        borderRadius: 2,
    },
    progressInactive: {
        backgroundColor: '#E5E7EB',
    },
    textContent: {
        alignItems: 'center',
        marginBottom: 30,
    },
    subtitle: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 8,
        fontWeight: '400',
        letterSpacing: 0.5,
    },
    title: {
        fontSize: 28,
        color: '#1F2937',
        textAlign: 'center',
        marginBottom: 12,
        fontWeight: '700',
        letterSpacing: 0.3,
        lineHeight: 34,
    },
    description: {
        fontSize: 15,
        color: '#6B7280',
        textAlign: 'center',
        fontWeight: '400',
        lineHeight: 22,
        paddingHorizontal: 10,
    },
    button: {
        backgroundColor: '#1F2937',
        paddingVertical: 16,
        borderRadius: 25,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.15,
        shadowRadius: 3.84,
        elevation: 5,
    },
    buttonText: {
        fontSize: 17,
        fontWeight: '600',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
});