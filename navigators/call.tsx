import React, { useEffect } from 'react';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
    CallingState,
    callManager,
    RingingCallContent,
    StreamCall,
    Call as StreamCallType,
    useCalls,
} from '@stream-io/video-react-native-sdk';
import { StyleSheet } from 'react-native';

import { NavigationHeader } from '@/components/calls/navigation-header';
import JoinCallScreen from '@/screens/call/join-call-screen';
import { CallStackParamList } from '@/types';
import {
    SafeAreaView,
    useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useOrientation } from '../hooks/useOrientation';

const CallStack = createNativeStackNavigator<CallStackParamList>();

const Calls = () => {
    const calls = useCalls().filter((c) => c.ringing);
    const { top } = useSafeAreaInsets();
    const orientation = useOrientation();

    const firstCall = calls[0];

    if (!firstCall) {
        return null;
    }

    return (
        <StreamCall call={firstCall}>
            <CallLeaveOnUnmount call={firstCall} />
            <SafeAreaView style={[styles.container, { top }]}>
                <RingingCallContent landscape={orientation === 'landscape'} />
            </SafeAreaView>
        </StreamCall>
    );
};

const CallLeaveOnUnmount = ({ call }: { call: StreamCallType }) => {
    useEffect(() => {
        callManager.start({
            audioRole: 'communicator',
            deviceEndpointType: 'speaker',
        });
        return () => {
            callManager.stop();
            if (call && call.state.callingState !== CallingState.LEFT) {
                call.leave();
            }
        };
    }, [call]);
    return null;
};

export const Call = () => {
    return (
        <>
            <CallStack.Navigator>
                <CallStack.Screen
                    name="JoinCallScreen"
                    component={JoinCallScreen}
                    options={{ header: NavigationHeader }}
                />
            </CallStack.Navigator>
            <Calls />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
    },
});