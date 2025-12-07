import { NavigationHeader } from '@/components/calls/navigation-header';
import { ChatScreen } from '@/screens/meeting/chat-screen';
import { GuestMeetingScreen } from '@/screens/meeting/guest-meeting-screen';
import { GuestModeScreen } from '@/screens/meeting/guest-mode-screen';
import JoinMeetingScreen from '@/screens/meeting/join-meeting-screen';
import { MeetingScreen } from '@/screens/meeting/meeting-screen';
import { MeetingStackParamList } from '@/types';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

const MeetingStack = createNativeStackNavigator<MeetingStackParamList>();

export const Meeting = () => {
    return (
        <MeetingStack.Navigator>
            <MeetingStack.Screen
                name="JoinMeetingScreen"
                component={JoinMeetingScreen}
                options={{ header: NavigationHeader }}
            />
            <MeetingStack.Screen
                name="MeetingScreen"
                component={MeetingScreen}
                options={{ headerShown: false }}
            />
            <MeetingStack.Screen
                name="GuestModeScreen"
                component={GuestModeScreen}
                options={{ headerShown: false }}
            />
            <MeetingStack.Screen
                name="GuestMeetingScreen"
                component={GuestMeetingScreen}
                options={{ headerShown: false }}
            />
            <MeetingStack.Screen
                name="ChatScreen"
                component={ChatScreen}
                options={{
                    headerTitle: 'Chat',
                    headerStyle: {
                        backgroundColor: 'black',
                    },
                    headerTitleStyle: {
                        color: 'white',
                    },
                }}
            />
        </MeetingStack.Navigator>
    );
};