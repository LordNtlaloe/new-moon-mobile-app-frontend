// app/(auth)/sign-in.tsx
import useUser from '@/context/user-context/hook'
import { Ionicons } from '@expo/vector-icons'
import { Link, useRouter } from 'expo-router'
import React from 'react'
import {
    ActivityIndicator,
    Alert,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native'

export default function SignInScreen() {
    const { login, currentUser } = useUser()
    const router = useRouter()

    const [email, setEmail] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [showPassword, setShowPassword] = React.useState(false)
    const [loading, setLoading] = React.useState(false)

    const onSignInPress = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password')
            return
        }

        setLoading(true)
        try {
            await login({
                email: email.trim(),
                password
            })
            console.log('Sign in successful')
        } catch (err: any) {
            // Provide more specific error messages
            let errorMessage = 'Sign in failed. Please try again.'

            if (err.message?.includes('Unexpected end of input')) {
                errorMessage = 'Server returned empty response. Please try again or contact support.'
            } else if (err.message?.includes('Network request failed')) {
                errorMessage = 'Network error. Please check your internet connection.'
            } else if (err.message) {
                errorMessage = err.message
            }

            Alert.alert('Sign In Error', errorMessage)
            console.error('Sign in error details:', err)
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

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Header */}
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="chevron-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <View style={styles.content}>
                        <Text style={styles.title}>Sign In</Text>
                        <Text style={styles.subtitle}>Let's sign in with your Fitline account</Text>

                        {/* Social Sign In Buttons */}
                        <TouchableOpacity
                            style={styles.socialButton}
                            disabled={loading}
                        >
                            <Ionicons name="logo-apple" size={20} color="#000" />
                            <Text style={styles.socialButtonText}>Sign in with Apple</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.socialButton}
                            disabled={loading}
                        >
                            <Image
                                source={{ uri: 'https://www.google.com/favicon.ico' }}
                                style={styles.googleIcon}
                            />
                            <Text style={styles.socialButtonText}>Sign in with Google</Text>
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>Or sign in with email</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Email Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={[styles.input, loading && styles.inputDisabled]}
                                autoCapitalize="none"
                                value={email}
                                placeholder="Enter your email"
                                placeholderTextColor="#9CA3AF"
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCorrect={false}
                                editable={!loading}
                                onSubmitEditing={() => {
                                    // Focus next input if needed, or submit
                                    onSignInPress()
                                }}
                            />
                        </View>

                        {/* Password Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Password</Text>
                            <View style={[styles.passwordContainer, loading && styles.inputDisabled]}>
                                <TextInput
                                    style={styles.passwordInput}
                                    value={password}
                                    placeholder="Enter your password"
                                    placeholderTextColor="#9CA3AF"
                                    secureTextEntry={!showPassword}
                                    onChangeText={setPassword}
                                    autoCorrect={false}
                                    editable={!loading}
                                    onSubmitEditing={onSignInPress}
                                    returnKeyType="go"
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={styles.eyeIcon}
                                    disabled={loading}
                                >
                                    <Ionicons
                                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                                        size={20}
                                        color={loading ? "#D1D5DB" : "#9CA3AF"}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Sign In Button */}
                        <TouchableOpacity
                            style={[styles.signInButton, loading && styles.buttonDisabled]}
                            onPress={onSignInPress}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.signInButtonText}>Sign In</Text>
                            )}
                        </TouchableOpacity>

                        {/* Forgot Password */}
                        <TouchableOpacity
                            style={styles.forgotPassword}
                            disabled={loading}
                        >
                            <Text style={styles.forgotPasswordText}>Forgot password?</Text>
                        </TouchableOpacity>

                        {/* Sign Up Link */}
                        <View style={styles.signUpContainer}>
                            <Text style={styles.signUpText}>Don't have an account? </Text>
                            <Link href="/(auth)/sign-up" asChild>
                                <TouchableOpacity disabled={loading}>
                                    <Text style={[styles.signUpLink, loading && styles.linkDisabled]}>Sign Up</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>

                    {/* Spacer for keyboard */}
                    <View style={styles.keyboardSpacer} />
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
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
        top: Platform.OS === 'ios' ? 50 : 30,
        left: 20,
        zIndex: 10,
        padding: 8,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 100,
        paddingBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#000',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 32,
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
    inputDisabled: {
        opacity: 0.6,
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
    signInButton: {
        backgroundColor: '#10B981',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    signInButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    forgotPassword: {
        alignItems: 'center',
        marginTop: 16,
    },
    forgotPasswordText: {
        fontSize: 14,
        color: '#10B981',
        fontWeight: '500',
    },
    signUpContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 24,
    },
    signUpText: {
        fontSize: 14,
        color: '#6B7280',
    },
    signUpLink: {
        fontSize: 14,
        color: '#10B981',
        fontWeight: '600',
    },
    linkDisabled: {
        opacity: 0.6,
    },
    keyboardSpacer: {
        height: Platform.OS === 'ios' ? 100 : 50,
    },
})