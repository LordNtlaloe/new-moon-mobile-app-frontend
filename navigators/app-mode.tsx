import { NavigationHeader } from '@/components/calls/navigation-header';
import { ChooseAppModeScreen } from '@/screens/choose-app-mode';
import { AppModeParamList } from '@/types';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';


const AppModeStack = createNativeStackNavigator<AppModeParamList>();

export const AppMode = () => {
    return (
        <AppModeStack.Navigator>
            <AppModeStack.Screen
                name="ChooseAppModeScreen"
                component={ChooseAppModeScreen}
                options={{ header: NavigationHeader }}
            />
        </AppModeStack.Navigator>
    );
};