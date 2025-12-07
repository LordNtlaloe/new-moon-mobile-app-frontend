// app/(auth)/sign-up.tsx
import useUser from '@/context/user-context/hook'
import { Link, useRouter } from 'expo-router'
import * as React from 'react'
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Image,
    ScrollView
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

export default function SignUpScreen() {
    const { register, currentUser } = useUser()
    const router = useRouter()

    const [fullName, setFullName] = React.useState('')
    const [email, setEmail] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [showPassword, setShowPassword] = React.useState(false)
    const [loading, setLoading] = React.useState(false)

    const onSignUpPress = async () => {
        const names = fullName.trim().split(' ')
        const firstName = names[0] || ''
        const lastName = names.slice(1).join(' ') || ''

        if (!firstName || !lastName) {
            Alert.alert('Error', 'Please enter your full name (first and last name)')
            return
        }

        if (!email.trim()) {
            Alert.alert('Error', 'Please enter your email')
            return
        }

        if (password.length < 8) {
            Alert.alert('Error', 'Password must be at least 8 characters')
            return
        }

        setLoading(true)
        try {
            await register({
                email: email.trim(),
                password,
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                role: 'CLIENT'
            })
            console.log('Sign up successful')
        } catch (err: any) {
            Alert.alert('Error', err.message || 'Sign up failed. Please try again.')
            console.error('Sign up error:', err)
        } finally {
            setLoading(false)
        }
    }

    React.useEffect(() => {
        if (currentUser) {
            redirectBasedOnRole(currentUser.role)
        }
    }, [currentUser])

    const redirectBasedOnRole = (role: string) => {
        switch (role) {
            case 'ADMIN':
                router.replace('/(admin)')
                break
            case 'TRAINER':
                router.replace('/(trainer)')
                break
            case 'CLIENT':
            default:
                router.replace('/(client)')
                break
        }
    }

    const isFormValid = fullName.trim().split(' ').length >= 2 &&
        email.trim() &&
        password.length >= 8

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
            {/* Header */}
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
            >
                <Ionicons name="chevron-back" size={24} color="#000" />
            </TouchableOpacity>

            <View style={styles.content}>
                <Text style={styles.title}>Sign Up</Text>

                {/* Social Sign Up Buttons */}
                <TouchableOpacity style={styles.socialButton}>
                    <Ionicons name="logo-apple" size={20} color="#000" />
                    <Text style={styles.socialButtonText}>Sign Up with Apple</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.socialButton}>
                    <Image
                        source={{ uri: 'https://www.google.com/favicon.ico' }}
                        style={styles.googleIcon}
                    />
                    <Text style={styles.socialButtonText}>Sign Up with Google</Text>
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.divider}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>Or sign up with email</Text>
                    <View style={styles.dividerLine} />
                </View>

                {/* Full Name Input */}
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Name</Text>
                    <TextInput
                        style={styles.input}
                        value={fullName}
                        placeholder="Maria Kozlova"
                        placeholderTextColor="#9CA3AF"
                        onChangeText={setFullName}
                        autoCapitalize="words"
                        autoCorrect={false}
                    />
                </View>

                {/* Email Input */}
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={styles.input}
                        autoCapitalize="none"
                        value={email}
                        placeholder="kozlova_maria@mail.com"
                        placeholderTextColor="#9CA3AF"
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCorrect={false}
                    />
                </View>

                {/* Password Input */}
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Password</Text>
                    <View style={styles.passwordContainer}>
                        <TextInput
                            style={styles.passwordInput}
                            value={password}
                            placeholder="••••••••"
                            placeholderTextColor="#9CA3AF"
                            secureTextEntry={!showPassword}
                            onChangeText={setPassword}
                            autoCorrect={false}
                        />
                        <TouchableOpacity
                            onPress={() => setShowPassword(!showPassword)}
                            style={styles.eyeIcon}
                        >
                            <Ionicons
                                name={showPassword ? "eye-off-outline" : "eye-outline"}
                                size={20}
                                color="#9CA3AF"
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Continue Button */}
                <TouchableOpacity
                    style={[styles.continueButton, (!isFormValid || loading) && styles.buttonDisabled]}
                    onPress={onSignUpPress}
                    disabled={!isFormValid || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.continueButtonText}>Continue</Text>
                    )}
                </TouchableOpacity>

                {/* Sign In Link */}
                <View style={styles.signInContainer}>
                    <Text style={styles.signInText}>Already have an account? </Text>
                    <Link href="/(auth)/sign-in" asChild>
                        <TouchableOpacity>
                            <Text style={styles.signInLink}>Sign In</Text>
                        </TouchableOpacity>
                    </Link>
                </View>

                {/* Terms and Conditions */}
                <View style={styles.termsContainer}>
                    <Text style={styles.termsText}>
                        By continuing forwards, you agree to Fitline's{'\n'}
                        <Text style={styles.termsLink}>Privacy Policy</Text>
                        {' and '}
                        <Text style={styles.termsLink}>Terms & Conditions</Text>
                    </Text>
                </View>
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContent: {
        flexGrow: 1,
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 100,
        paddingBottom: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#000',
        marginBottom: 24,
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    socialButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#000',
        marginLeft: 8,
    },
    googleIcon: {
        width: 20,
        height: 20,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E5E7EB',
    },
    dividerText: {
        fontSize: 13,
        color: '#9CA3AF',
        marginHorizontal: 12,
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 16,
        fontSize: 15,
        color: '#000',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
    },
    passwordInput: {
        flex: 1,
        padding: 16,
        fontSize: 15,
        color: '#000',
    },
    eyeIcon: {
        paddingRight: 16,
    },
    continueButton: {
        backgroundColor: '#10B981',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    continueButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    signInContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 24,
    },
    signInText: {
        fontSize: 14,
        color: '#6B7280',
    },
    signInLink: {
        fontSize: 14,
        color: '#10B981',
        fontWeight: '600',
    },
    termsContainer: {
        marginTop: 24,
        alignItems: 'center',
    },
    termsText: {
        fontSize: 12,
        color: '#9CA3AF',
        textAlign: 'center',
        lineHeight: 18,
    },
    termsLink: {
        color: '#10B981',
        fontWeight: '500',
    },
})