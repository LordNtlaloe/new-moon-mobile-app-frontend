import useUser from '@/context/user-context/hook';
import {
    Call,
    GetOrCreateCallRequest,
    useI18n,
    useStreamVideoClient,
} from '@stream-io/video-react-native-sdk';
import React, { useState } from 'react';
import {
    Alert,
    Button,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';

const generateRoomId = () => Math.random().toString(36).substring(2, 12);

const generateRoomPayload = ({
    user,
    title,
    description,
}: {
    user: { id: string; name: string; image: string | undefined };
    description?: string;
    title?: string;
}): GetOrCreateCallRequest => {
    // Validate user has an ID
    if (!user.id || user.id.trim() === '') {
        throw new Error('User ID is required to create a room');
    }

    return {
        data: {
            members: [{
                user_id: user.id.trim(), // ← Ensure ID is not empty
                role: 'admin'
            }],
            custom: {
                title: title || `${user.name}'s Room`,
                description: description || `Room created by ${user.name}.`,
                hosts: [user],
            },
        },
    };
};

type Props = {
    modalVisible: boolean;
    setCall: (call: Call) => void;
    onClose: () => void;
};

export default function CreateRoomModal(props: Props) {
    const client = useStreamVideoClient();
    const { t } = useI18n();
    const { currentUser } = useUser(); // ← Use your user context

    const [title, setTitle] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const [isCreating, setIsCreating] = useState(false);

    const createRoom = async () => {
        if (!client) {
            Alert.alert('Error', 'Video client not available');
            return;
        }

        // Validate currentUser exists
        if (!currentUser || !currentUser.id) {
            Alert.alert('Error', 'You must be logged in to create a room');
            return;
        }

        setIsCreating(true);

        try {
            const user = {
                id: currentUser.id,
                name: currentUser.firstName
                    ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim()
                    : currentUser.email || 'User',
                image: currentUser.avatar,
            };

            // Generate room payload with validation
            const roomPayload = generateRoomPayload({
                user,
                title: title || undefined,
                description: description || undefined
            });

            const call = client.call('audio_room', generateRoomId());

            // Create the call
            await call.getOrCreate(roomPayload);

            // Set the call in parent component
            props.setCall(call);

            // Close modal
            props.onClose();

        } catch (error: any) {
            console.error('Error creating room:', error);
            Alert.alert(
                'Error Creating Room',
                error.message || 'Failed to create audio room. Please try again.'
            );
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={props.modalVisible}
            onRequestClose={props.onClose}
            supportedOrientations={['portrait', 'landscape']}
        >
            <Pressable style={styles.centeredView} onPress={props.onClose}>
                <View style={styles.modalView}>
                    <TextInput
                        placeholder={t('Type the title of the room')}
                        value={title}
                        style={styles.textInputTitle}
                        autoCorrect={false}
                        placeholderTextColor="#808080"
                        underlineColorAndroid="transparent"
                        onChangeText={setTitle}
                    />
                    <TextInput
                        placeholder={t('Type the description of the room')}
                        value={description}
                        multiline={true}
                        autoCorrect={false}
                        placeholderTextColor="#808080"
                        underlineColorAndroid="transparent"
                        style={styles.textInputDescription}
                        onChangeText={setDescription}
                    />
                    <Button
                        onPress={createRoom}
                        title={isCreating ? t('Creating...') : t('Create')}
                        disabled={isCreating || !currentUser?.id}
                    />

                    {/* Debug info - remove in production */}
                    {__DEV__ && currentUser && (
                        <View style={styles.debugInfo}>
                            <Text style={styles.debugText}>
                                User ID: {currentUser.id || 'No ID'}
                            </Text>
                            <Text style={styles.debugText}>
                                User Name: {currentUser.firstName} {currentUser.lastName}
                            </Text>
                        </View>
                    )}
                </View>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        paddingTop: 100,
        backgroundColor: 'rgba(0,0,0,0.8)',
    },
    modalView: {
        marginHorizontal: 16,
        backgroundColor: 'white',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 20,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    textInputTitle: {
        padding: 12,
        color: 'black',
        backgroundColor: '#f5f5f5',
        height: 48,
        borderRadius: 8,
        marginBottom: 12,
        fontSize: 16,
    },
    textInputDescription: {
        padding: 12,
        color: 'black',
        backgroundColor: '#f5f5f5',
        height: 80,
        borderRadius: 8,
        marginBottom: 20,
        fontSize: 16,
        textAlignVertical: 'top',
    },
    debugInfo: {
        marginTop: 12,
        padding: 8,
        backgroundColor: '#f0f0f0',
        borderRadius: 6,
    },
    debugText: {
        fontSize: 12,
        color: '#666',
    },
});