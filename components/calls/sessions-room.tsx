import { Ionicons } from '@expo/vector-icons';
import {
    CallContent,
    CallParticipantsList,
    CallingState,
    useCallStateHooks
} from '@stream-io/video-react-native-sdk';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type CallLayoutType = 'speaker-left' | 'speaker-top' | 'grid';

const SessionRoom = () => {
    const params = useLocalSearchParams();
    const isPersonalRoom = params.personal === 'true';

    const [layout, setLayout] = useState<CallLayoutType>('grid');
    const [showParticipants, setShowParticipants] = useState(false);
    const [showLayoutMenu, setShowLayoutMenu] = useState(false);

    // Get hooks from useCallStateHooks
    const { useCallCallingState, useParticipants } = useCallStateHooks();
    const callingState = useCallCallingState();
    const participants = useParticipants();

    if (callingState !== CallingState.JOINED) {
        return (
            <View style={styles.loaderContainer}>
                <Text style={styles.loaderText}>Joining call...</Text>
            </View>
        );
    }

    const handleEndCall = () => {
        router.push('/');
    };

    const renderLayoutMenu = () => (
        <Modal
            visible={showLayoutMenu}
            transparent
            animationType="fade"
            onRequestClose={() => setShowLayoutMenu(false)}
        >
            <Pressable
                style={styles.modalOverlay}
                onPress={() => setShowLayoutMenu(false)}
            >
                <View style={styles.menuContainer}>
                    {[
                        { label: 'Grid', value: 'grid' as CallLayoutType },
                        { label: 'Speaker Left', value: 'speaker-left' as CallLayoutType },
                        { label: 'Speaker Top', value: 'speaker-top' as CallLayoutType },
                    ].map((item, index) => (
                        <Pressable
                            key={index}
                            style={({ pressed }) => [
                                styles.menuItem,
                                pressed && styles.menuItemPressed,
                                layout === item.value && styles.menuItemActive,
                            ]}
                            onPress={() => {
                                setLayout(item.value);
                                setShowLayoutMenu(false);
                            }}
                        >
                            <Text style={styles.menuItemText}>{item.label}</Text>
                            {layout === item.value && (
                                <Ionicons name="checkmark" size={20} color="#4CAF50" />
                            )}
                        </Pressable>
                    ))}
                </View>
            </Pressable>
        </Modal>
    );

    const renderParticipantsModal = () => (
        <Modal
            visible={showParticipants}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setShowParticipants(false)}
        >
            <SafeAreaView style={styles.participantsModal}>
                <View style={styles.participantsHeader}>
                    <Text style={styles.participantsTitle}>
                        Participants ({participants.length})
                    </Text>
                    <Pressable onPress={() => setShowParticipants(false)}>
                        <Ionicons name="close" size={24} color="#fff" />
                    </Pressable>
                </View>
                <CallParticipantsList participants={participants} />
            </SafeAreaView>
        </Modal>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.content}>
                {/* Call Content Area */}
                <View style={styles.videoContainer}>
                    <CallContent
                        landscape={layout === 'speaker-left'}
                        CallParticipantsList={layout === 'grid' ? undefined : () => null}
                    />
                </View>

                {/* Bottom Controls */}
                <View style={styles.controlsContainer}>
                    <View style={styles.controlsRow}>
                        {/* Main Call Controls 
                        <CallControls onHangupCallHandler={handleEndCall} />
                        */}
                    </View>

                    <View style={styles.secondaryControls}>
                        {/* Layout Selector */}
                        <Pressable
                            style={({ pressed }) => [
                                styles.controlButton,
                                pressed && styles.controlButtonPressed,
                            ]}
                            onPress={() => setShowLayoutMenu(true)}
                        >
                            <Ionicons name="grid-outline" size={20} color="#fff" />
                        </Pressable>

                        {/* Call Stats - Custom implementation since CallStatsButton doesn't exist in RN SDK */}
                        <Pressable
                            style={({ pressed }) => [
                                styles.controlButton,
                                pressed && styles.controlButtonPressed,
                            ]}
                            onPress={() => {
                                // You can implement custom stats display here
                                console.log('Stats button pressed');
                            }}
                        >
                            <Ionicons name="stats-chart-outline" size={20} color="#fff" />
                        </Pressable>

                        {/* Participants List */}
                        <Pressable
                            style={({ pressed }) => [
                                styles.controlButton,
                                pressed && styles.controlButtonPressed,
                            ]}
                            onPress={() => setShowParticipants(true)}
                        >
                            <Ionicons name="people-outline" size={20} color="#fff" />
                        </Pressable>

                        {/* End Call (only if not personal room) */}
                        {!isPersonalRoom && (
                            <Pressable
                                style={({ pressed }) => [
                                    styles.endCallButton,
                                    pressed && styles.endCallButtonPressed,
                                ]}
                                onPress={handleEndCall}
                            >
                                <Ionicons name="call" size={20} color="#fff" />
                                <Text style={styles.endCallText}>End</Text>
                            </Pressable>
                        )}
                    </View>
                </View>
            </View>

            {/* Modals */}
            {renderLayoutMenu()}
            {renderParticipantsModal()}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    content: {
        flex: 1,
    },
    loaderContainer: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loaderText: {
        color: '#fff',
        fontSize: 16,
        marginTop: 16,
    },
    videoContainer: {
        flex: 1,
    },
    controlsContainer: {
        paddingHorizontal: 16,
        paddingBottom: 20,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
    },
    controlsRow: {
        marginBottom: 12,
    },
    secondaryControls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    controlButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#19232d',
        justifyContent: 'center',
        alignItems: 'center',
    },
    controlButtonPressed: {
        backgroundColor: '#4c535b',
        opacity: 0.8,
    },
    endCallButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 24,
        backgroundColor: '#FF3B30',
    },
    endCallButtonPressed: {
        opacity: 0.8,
    },
    endCallText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuContainer: {
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        minWidth: 200,
        paddingVertical: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    menuItemPressed: {
        backgroundColor: '#2a2a2a',
    },
    menuItemActive: {
        backgroundColor: '#2a2a2a',
    },
    menuItemText: {
        color: '#fff',
        fontSize: 16,
    },
    participantsModal: {
        flex: 1,
        backgroundColor: '#000',
    },
    participantsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    participantsTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
});

export default SessionRoom;