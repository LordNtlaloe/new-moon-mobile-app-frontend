// /components/MeetingSetup.tsx
import { appTheme } from '@/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    Call,
    useCallStateHooks,
    VideoRenderer,
} from '@stream-io/video-react-native-sdk';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface MeetingSetupProps {
  call: Call;
  currentUser: any;
  setIsSetupComplete: (value: boolean) => void;
}

const MeetingSetup: React.FC<MeetingSetupProps> = ({
  call,
  currentUser,
  setIsSetupComplete,
}) => {
  const [guestName, setGuestName] = useState('');
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [isMicCamToggled, setIsMicCamToggled] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [previewStarted, setPreviewStarted] = useState(false);

  const { useCallEndedAt, useCallStartsAt, useLocalParticipant } = useCallStateHooks();
  const callStartsAt = useCallStartsAt();
  const callEndedAt = useCallEndedAt();
  const localParticipant = useLocalParticipant();

  const callTimeNotArrived = callStartsAt && new Date(callStartsAt) > new Date();
  const callHasEnded = !!callEndedAt;

  // Load guest name from storage
  useEffect(() => {
    const loadGuestName = async () => {
      try {
        const savedName = await AsyncStorage.getItem('stream-guest-name');
        if (savedName) {
          setGuestName(savedName);
          setShowGuestForm(true);
        }
      } catch (error) {
        console.error('Error loading guest name:', error);
      }
    };

    if (!currentUser) {
      loadGuestName();
    }
  }, [currentUser]);

  // Start camera preview
  useEffect(() => {
    const startPreview = async () => {
      if (previewStarted) return;
      
      try {
        if (!isMicCamToggled) {
          await call.camera.enable();
          await call.microphone.enable();
        }
        setPreviewStarted(true);
      } catch (error) {
        console.error('Error starting preview:', error);
      }
    };

    startPreview();

    return () => {
      if (previewStarted && !isJoining) {
        call.camera.disable();
        call.microphone.disable();
      }
    };
  }, [call, isMicCamToggled, previewStarted, isJoining]);

  // Toggle camera and mic
  useEffect(() => {
    if (!previewStarted) return;

    const toggleDevices = async () => {
      try {
        if (isMicCamToggled) {
          await call.camera.disable();
          await call.microphone.disable();
        } else {
          await call.camera.enable();
          await call.microphone.enable();
        }
      } catch (error) {
        console.error('Error toggling devices:', error);
      }
    };

    toggleDevices();
  }, [isMicCamToggled, call, previewStarted]);

  const handleJoin = async () => {
    if (!currentUser && !guestName.trim()) {
      Alert.alert('Name Required', 'Please enter your name to join as a guest');
      return;
    }

    setIsJoining(true);

    try {
      // Save guest name
      if (!currentUser && guestName.trim()) {
        await AsyncStorage.setItem('stream-guest-name', guestName.trim());
      }

      // Enable devices if needed before joining
      if (!isMicCamToggled) {
        await call.camera.enable();
        await call.microphone.enable();
      }

      // Join the call
      await call.join({ create: true });
      
      setIsSetupComplete(true);
    } catch (error) {
      console.error('Error joining call:', error);
      Alert.alert('Join Error', 'Failed to join the meeting. Please try again.');
      setIsJoining(false);
    }
  };

  // Call time not arrived
  if (callTimeNotArrived) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.alertContainer}>
          <Text style={styles.alertTitle}>Session Not Started</Text>
          <Text style={styles.alertMessage}>
            Your session has not started yet. It is scheduled for{' '}
            {callStartsAt.toLocaleString()}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Call ended
  if (callHasEnded) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.alertContainer}>
          <Text style={styles.alertTitle}>Call Ended</Text>
          <Text style={styles.alertMessage}>
            The call has been ended by the host
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Setup</Text>

        {/* Guest Sign In Options */}
        {!currentUser && !showGuestForm && (
          <View style={styles.guestOptions}>
            <Text style={styles.guestPrompt}>
              Sign in to display your name to other participants
            </Text>
            <View style={styles.buttonRow}>
              <Pressable style={styles.signInButton}>
                <Text style={styles.buttonText}>Sign In</Text>
              </Pressable>
              <Pressable style={styles.createAccountButton}>
                <Text style={styles.buttonText}>Create Account</Text>
              </Pressable>
            </View>
            <Pressable
              style={styles.guestButton}
              onPress={() => setShowGuestForm(true)}
            >
              <Text style={styles.buttonText}>Continue as Guest</Text>
            </Pressable>
          </View>
        )}

        {/* Video Preview and Setup */}
        {(currentUser || showGuestForm) && (
          <>
            {/* Video Preview */}
            <View style={styles.videoPreview}>
              {localParticipant?.videoStream && !isMicCamToggled ? (
                <VideoRenderer
                  participant={localParticipant}
                  trackType="videoTrack"
                />
              ) : (
                <View style={styles.videoPlaceholder}>
                  <Text style={styles.videoPlaceholderText}>
                    {isMicCamToggled ? 'Camera Off' : 'Starting camera...'}
                  </Text>
                </View>
              )}
            </View>

            {/* Guest Name Input */}
            {!currentUser && (
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Your Display Name</Text>
                <TextInput
                  style={styles.input}
                  value={guestName}
                  onChangeText={setGuestName}
                  placeholder="Enter your name"
                  placeholderTextColor="#999"
                />
                <Text style={styles.inputHelper}>
                  This name will be visible to other participants
                </Text>
                {!guestName.trim() && (
                  <Text style={styles.inputWarning}>
                    Please enter a name to continue
                  </Text>
                )}
              </View>
            )}

            {/* Mic/Camera Toggle */}
            <View style={styles.toggleContainer}>
              <Text style={styles.toggleLabel}>
                Join with mic and camera off
              </Text>
              <Switch
                value={isMicCamToggled}
                onValueChange={setIsMicCamToggled}
                trackColor={{ false: '#767577', true: appTheme.colors.primary }}
                thumbColor={isMicCamToggled ? '#fff' : '#f4f3f4'}
              />
            </View>

            {/* Join Button */}
            <Pressable
              style={[
                styles.joinButton,
                (!currentUser && !guestName.trim()) && styles.joinButtonDisabled,
              ]}
              onPress={handleJoin}
              disabled={(!currentUser && !guestName.trim()) || isJoining}
            >
              {isJoining ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.joinButtonText}>
                  {currentUser
                    ? `Join as ${currentUser.firstName || currentUser.email}`
                    : guestName.trim()
                      ? `Join as ${guestName.trim()}`
                      : 'Enter name to join'}
                </Text>
              )}
            </Pressable>
          </>
        )}
      </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 24,
  },
  alertContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  alertTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  alertMessage: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
  },
  guestOptions: {
    width: '100%',
    maxWidth: 400,
    marginBottom: 24,
  },
  guestPrompt: {
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  signInButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  createAccountButton: {
    flex: 1,
    backgroundColor: '#9333ea',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  guestButton: {
    backgroundColor: '#4b5563',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  videoPreview: {
    width: '100%',
    maxWidth: 500,
    aspectRatio: 16 / 9,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  videoPlaceholderText: {
    color: '#999',
    fontSize: 16,
  },
  inputContainer: {
    width: '100%',
    maxWidth: 400,
    marginBottom: 20,
  },
  inputLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#374151',
    color: '#fff',
    borderWidth: 1,
    borderColor: '#4b5563',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  inputHelper: {
    color: '#9ca3af',
    fontSize: 14,
    marginTop: 4,
  },
  inputWarning: {
    color: '#fbbf24',
    fontSize: 14,
    marginTop: 4,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 400,
    marginBottom: 24,
  },
  toggleLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  joinButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
  },
  joinButtonDisabled: {
    backgroundColor: '#6b7280',
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MeetingSetup;