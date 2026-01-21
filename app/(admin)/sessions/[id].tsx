// app/(admin)/meeting/[id].tsx
import MeetingSetup from '@/components/calls/meeting-setup';
import SessionRoom from '@/components/calls/sessions-room';
import useUser from '@/context/user-context/hook';
import { appTheme } from '@/theme';
import {
  Call,
  StreamCall,
  useConnectedUser,
  useStreamVideoClient,
} from '@stream-io/video-react-native-sdk';
import { Audio } from 'expo-av';
import { Camera } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AdminMeetingScreen() {
  const params = useLocalSearchParams();
  const id = params.id as string | undefined;
  const sessionId = id;

  const videoClient = useStreamVideoClient();
  const connectedUser = useConnectedUser();
  const { currentUser, authToken, isInitialized } = useUser();

  const [call, setCall] = useState<Call | null>(null);
  const [isCallLoading, setIsCallLoading] = useState(true);
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initializedRef = useRef(false);

  // Debug logs
  useEffect(() => {
    console.log('=== AdminMeetingScreen Debug ===');
    console.log('All params:', params);
    console.log('Session ID:', sessionId);
    console.log('Video Client exists:', !!videoClient);
    console.log('Connected User exists:', !!connectedUser);
    console.log('Current User exists:', !!currentUser);
    console.log('Is Initialized:', isInitialized);
  }, [params, sessionId, videoClient, connectedUser, currentUser, isInitialized]);

  /**
   * CREATE CALL INSTANCE (don't join yet)
   */
  useEffect(() => {
    if (!videoClient || !connectedUser || !sessionId || initializedRef.current) {
      console.log('Cannot create call - missing requirements:', {
        hasVideoClient: !!videoClient,
        hasConnectedUser: !!connectedUser,
        hasSessionId: !!sessionId,
        isInitialized: initializedRef.current
      });
      return;
    }

    initializedRef.current = true;
    console.log('✅ Creating call instance...');

    const createCall = async () => {
      try {
        // Request Permissions
        console.log('Requesting permissions...');
        const cameraPermission = await Camera.requestCameraPermissionsAsync();
        const audioPermission = await Audio.requestPermissionsAsync();

        if (
          cameraPermission.status !== 'granted' ||
          audioPermission.status !== 'granted'
        ) {
          throw new Error('Camera and microphone permissions are required');
        }

        console.log('✅ Permissions granted');
        console.log('Creating call with type: default, id:', sessionId);

        // Create call instance (don't join yet)
        const newCall = videoClient.call('default', sessionId);
        console.log('✅ Call instance created');

        setCall(newCall);
        setIsCallLoading(false);
      } catch (err) {
        console.error('❌ Call creation error:', err);
        setError(err instanceof Error ? err.message : 'Failed to create call');
        setIsCallLoading(false);
        initializedRef.current = false;
      }
    };

    createCall();

    return () => {
      console.log('🔄 Cleaning up call creation effect');
      initializedRef.current = false;
    };
  }, [videoClient, connectedUser, sessionId]);

  /**
   * CLEANUP ON UNMOUNT
   */
  useEffect(() => {
    return () => {
      if (call && isSetupComplete) {
        console.log('🔌 Cleaning up call on unmount');
        const cleanup = async () => {
          try {
            await call.camera.disable();
            await call.microphone.disable();
            await call.leave();
            console.log('✅ Call cleanup complete');
          } catch (err) {
            console.warn('⚠️ Cleanup error:', err);
          }
        };
        cleanup();
      }
    };
  }, [call, isSetupComplete]);

  /**
   * MANUAL END CALL
   */
  const handleEndCall = useCallback(async () => {
    console.log('🔚 Ending call...');
    try {
      if (call) {
        await call.camera.disable();
        await call.microphone.disable();
        await call.leave();
        console.log('✅ Call ended successfully');
      }
    } catch (err) {
      console.error('❌ End call error:', err);
    } finally {
      router.back();
    }
  }, [call]);

  /**
   * ERROR UI
   */
  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <View style={styles.errorContent}>
          <Text style={styles.errorTitle}>Connection Error</Text>
          <Text style={styles.errorMessage}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => {
              setError(null);
              setIsCallLoading(true);
              initializedRef.current = false;
              setCall(null);
            }}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>

          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  /**
   * LOADING UI
   */
  if (!connectedUser || !call || isCallLoading || !isInitialized || !authToken) {
    if (!connectedUser) console.log('⏳ Waiting for connected user');
    if (!call) console.log('⏳ Waiting for call');
    if (isCallLoading) console.log('⏳ Call is loading');
    if (!isInitialized) console.log('⏳ Waiting for initialization');
    if (!authToken) console.log('⏳ Waiting for auth token');

    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={appTheme.colors.primary} />
        <Text style={styles.loadingText}>Initializing call…</Text>
      </View>
    );
  }

  console.log('✅ Rendering call interface');

  /**
   * SETUP OR CALL UI
   */
  return (
    <StreamCall call={call}>
      {!isSetupComplete ? (
        <MeetingSetup
          call={call}
          currentUser={currentUser}
          setIsSetupComplete={setIsSetupComplete}
        />
      ) : (
        <SessionRoom />
      )}
    </StreamCall>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: appTheme.colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#333',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});