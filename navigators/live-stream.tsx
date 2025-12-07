import { NavigationHeader } from '@/components/calls/navigation-header';
import { LiveStreamChooseScreen } from '@/screens/live-stream';
import { HostLiveStreamScreen } from '@/screens/live-stream/host-live-stream';
import { JoinLiveStream } from '@/screens/live-stream/join-livestream';
import { QRScanner } from '@/screens/live-stream/qr-scanner';
import { ViewLiveStreamScreen } from '@/screens/live-stream/view-livestream';
import { LiveStreamParamList } from '@/types';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

const LiveStreamStack = createNativeStackNavigator<LiveStreamParamList>();

export const LiveStream = () => {
    return (
        <LiveStreamStack.Navigator>
            <LiveStreamStack.Screen
                name="LiveStreamChoose"
                component={LiveStreamChooseScreen}
                options={{ header: NavigationHeader }}
            />
            <LiveStreamStack.Screen
                name="JoinLiveStream"
                component={JoinLiveStream}
                options={{ header: NavigationHeader }}
            />
            <LiveStreamStack.Screen
                name="HostLiveStream"
                component={HostLiveStreamScreen}
                options={{ headerShown: false }}
            />
            <LiveStreamStack.Screen
                name="ViewerLiveStream"
                component={ViewLiveStreamScreen}
                options={{ headerShown: false }}
            />
            <LiveStreamStack.Screen
                name="QRScanner"
                component={QRScanner}
                options={{ headerShown: false }}
            />
        </LiveStreamStack.Navigator>
    );
};