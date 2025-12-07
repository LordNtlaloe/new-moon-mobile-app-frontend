import useUser from '@/context/user-context/hook';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function PersonalDataScreen() {
    const router = useRouter();
    const { currentUser, updateUserProfile, isLoading } = useUser();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
    });

    const [isEditing, setIsEditing] = useState(false);

    // Initialize form with user data
    useEffect(() => {
        if (currentUser) {
            setFormData({
                firstName: currentUser.firstName || '',
                lastName: currentUser.lastName || '',
                email: currentUser.email || '',
                phone: currentUser.phone || '',
            });
        }
    }, [currentUser]);

    const handleChange = (field: string, value: string | Date) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };


    const handleSubmit = async () => {
        try {
            if (!formData.firstName || !formData.lastName) {
                Alert.alert('Error', 'First name and last name are required');
                return;
            }

            const updateData = {
                firstName: formData.firstName,
                lastName: formData.lastName,
                phone: formData.phone || undefined,
            };

            await updateUserProfile(updateData);

            Alert.alert('Success', 'Profile updated successfully');
            setIsEditing(false);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to update profile');
        }
    };

    const handleCancel = () => {
        if (currentUser) {
            setFormData({
                firstName: currentUser.firstName || '',
                lastName: currentUser.lastName || '',
                email: currentUser.email || '',
                phone: currentUser.phone || '',
            });
        }
        setIsEditing(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#B8FF5C', '#F5F5F5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.3 }}
                style={styles.gradient}
            >
                <ScrollView style={styles.scrollView}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => router.back()}
                        >
                            <Ionicons name="arrow-back" size={24} color="#000" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Personal Data</Text>
                        {isEditing ? (
                            <View style={styles.headerActions}>
                                <TouchableOpacity
                                    style={styles.cancelButton}
                                    onPress={handleCancel}
                                >
                                    <Text style={styles.cancelButtonText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.saveButton}
                                    onPress={handleSubmit}
                                    disabled={isLoading}
                                >
                                    <Text style={styles.saveButtonText}>
                                        {isLoading ? 'Saving...' : 'Save'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                style={styles.editButton}
                                onPress={() => setIsEditing(true)}
                            >
                                <Text style={styles.editButtonText}>Edit</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Form */}
                    <View style={styles.formContainer}>
                        {/* Full Name */}
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Full Name</Text>
                            <View style={styles.nameContainer}>
                                <TextInput
                                    style={[styles.input, styles.nameInput, !isEditing && styles.disabledInput]}
                                    placeholder="First Name"
                                    value={formData.firstName}
                                    onChangeText={(value) => handleChange('firstName', value)}
                                    editable={isEditing}
                                />
                                <TextInput
                                    style={[styles.input, styles.nameInput, !isEditing && styles.disabledInput]}
                                    placeholder="Last Name"
                                    value={formData.lastName}
                                    onChangeText={(value) => handleChange('lastName', value)}
                                    editable={isEditing}
                                />
                            </View>
                        </View>

                        {/* Email */}
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={[styles.input, styles.disabledInput]}
                                value={formData.email}
                                editable={false}
                                selectTextOnFocus={false}
                            />
                        </View>

                        {/* Phone Number */}
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Phone Number</Text>
                            <TextInput
                                style={[styles.input, !isEditing && styles.disabledInput]}
                                placeholder="+1 (234) 567-8900"
                                value={formData.phone}
                                onChangeText={(value) => handleChange('phone', value)}
                                editable={isEditing}
                                keyboardType="phone-pad"
                            />
                        </View>
                    </View>
                </ScrollView>
            </LinearGradient>
        </SafeAreaView>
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
    scrollView: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: 'transparent',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    editButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    editButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#10B981',
    },
    cancelButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#6B7280',
    },
    saveButton: {
        backgroundColor: '#10B981',
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 8,
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    formContainer: {
        paddingHorizontal: 24,
        paddingTop: 20,
    },
    formGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6B7280',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#000',
    },
    disabledInput: {
        backgroundColor: '#F9FAFB',
        color: '#6B7280',
        borderColor: '#F3F4F6',
    },
    nameContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    nameInput: {
        flex: 1,
    },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    dateButtonText: {
        fontSize: 16,
        color: '#000',
    },
    placeholderText: {
        color: '#9CA3AF',
    },
    genderContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    genderOption: {
        flex: 1,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    genderOptionSelected: {
        backgroundColor: '#10B981',
        borderColor: '#10B981',
    },
    genderOptionText: {
        fontSize: 16,
        color: '#6B7280',
    },
    genderOptionTextSelected: {
        color: '#fff',
        fontWeight: '500',
    },
});