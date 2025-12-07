import useUser from '@/context/user-context/hook';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function EditProfilePictureScreen() {
    const router = useRouter();
    const { currentUser, updateProfilePicture, removeProfilePicture, isLoading } = useUser();

    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const handlePickImage = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled) {
                setSelectedImage(result.assets[0].uri);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to pick image');
        }
    };

    const handleTakePhoto = async () => {
        try {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('Permission Required', 'Camera permission is required to take photos');
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled) {
                setSelectedImage(result.assets[0].uri);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to take photo');
        }
    };

    const handleUpload = async () => {
        if (!selectedImage) {
            Alert.alert('Error', 'Please select an image first');
            return;
        }

        setUploading(true);
        try {
            // In a real app, you would upload the image to a cloud storage service
            // and then update the profile with the URL. For this example, we'll use the local URI.
            // Replace this with your actual image upload logic.

            // Example: Upload to Cloudinary, AWS S3, etc.
            // const uploadResponse = await uploadToCloud(selectedImage);
            // const imageUrl = uploadResponse.url;

            // For now, we'll use a placeholder or the local URI
            const imageUrl = selectedImage; // Replace with actual uploaded URL

            await updateProfilePicture(imageUrl);

            Alert.alert('Success', 'Profile picture updated successfully');
            router.back();
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to upload image');
        } finally {
            setUploading(false);
        }
    };

    const handleRemove = async () => {
        Alert.alert(
            'Remove Profile Picture',
            'Are you sure you want to remove your profile picture?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await removeProfilePicture();
                            Alert.alert('Success', 'Profile picture removed successfully');
                            router.back();
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to remove picture');
                        }
                    },
                },
            ]
        );
    };

    const displayImage = selectedImage || currentUser?.avatar;

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#B8FF5C', '#F5F5F5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.3 }}
                style={styles.gradient}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Profile Picture</Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Profile Image */}
                <View style={styles.imageContainer}>
                    <View style={styles.profileImageWrapper}>
                        {displayImage ? (
                            <Image
                                source={{ uri: displayImage }}
                                style={styles.profileImage}
                                resizeMode="cover"
                            />
                        ) : (
                            <View style={styles.placeholderImage}>
                                <Text style={styles.placeholderText}>
                                    {currentUser?.firstName?.[0]}{currentUser?.lastName?.[0]}
                                </Text>
                            </View>
                        )}

                        {uploading && (
                            <View style={styles.uploadingOverlay}>
                                <ActivityIndicator size="large" color="#fff" />
                                <Text style={styles.uploadingText}>Uploading...</Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.userName}>
                        {currentUser?.firstName} {currentUser?.lastName}
                    </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.pickButton]}
                        onPress={handlePickImage}
                        disabled={uploading}
                    >
                        <Ionicons name="images-outline" size={24} color="#10B981" />
                        <Text style={styles.actionButtonText}>Choose from Gallery</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.cameraButton]}
                        onPress={handleTakePhoto}
                        disabled={uploading}
                    >
                        <Ionicons name="camera-outline" size={24} color="#3B82F6" />
                        <Text style={styles.actionButtonText}>Take Photo</Text>
                    </TouchableOpacity>

                    {currentUser?.avatar && (
                        <TouchableOpacity
                            style={[styles.actionButton, styles.removeButton]}
                            onPress={handleRemove}
                            disabled={uploading}
                        >
                            <Ionicons name="trash-outline" size={24} color="#EF4444" />
                            <Text style={styles.actionButtonText}>Remove Current Picture</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Save Button */}
                {selectedImage && (
                    <View style={styles.saveContainer}>
                        <TouchableOpacity
                            style={styles.saveButton}
                            onPress={handleUpload}
                            disabled={uploading || isLoading}
                        >
                            {uploading || isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                )}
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 60,
        paddingBottom: 20,
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
    },
    imageContainer: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    profileImageWrapper: {
        position: 'relative',
        marginBottom: 16,
    },
    profileImage: {
        width: 160,
        height: 160,
        borderRadius: 80,
        borderWidth: 4,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    placeholderImage: {
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    placeholderText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#fff',
    },
    uploadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: 80,
        justifyContent: 'center',
        alignItems: 'center',
    },
    uploadingText: {
        color: '#fff',
        marginTop: 8,
        fontSize: 14,
    },
    userName: {
        fontSize: 24,
        fontWeight: '600',
        color: '#000',
        marginTop: 8,
    },
    actionsContainer: {
        paddingHorizontal: 24,
        gap: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        gap: 12,
    },
    pickButton: {
        borderLeftWidth: 4,
        borderLeftColor: '#10B981',
    },
    cameraButton: {
        borderLeftWidth: 4,
        borderLeftColor: '#3B82F6',
    },
    removeButton: {
        borderLeftWidth: 4,
        borderLeftColor: '#EF4444',
    },
    actionButtonText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#000',
        flex: 1,
    },
    saveContainer: {
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 20,
    },
    saveButton: {
        backgroundColor: '#10B981',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    saveButtonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
    },
});