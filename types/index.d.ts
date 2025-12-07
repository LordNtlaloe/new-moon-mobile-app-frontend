// types.ts
import { NativeStackScreenProps } from '@react-navigation/native-stack';

// App Mode Navigation Types
export type AppModeParamList = {
  ChooseAppModeScreen: undefined;
};

// Call Navigation Types
export type CallStackParamList = {
  JoinCallScreen: undefined;
};

// Live Stream Navigation Types
export type LiveStreamParamList = {
  LiveStreamChoose: undefined;
  JoinLiveStream: {
    mode: 'host' | 'viewer';
    scannedCallId?: string;
  };
  HostLiveStream: {
    callId: string;
  };
  ViewerLiveStream: {
    callId: string;
  };
  QRScanner: {
    onScan: (callId: string) => void;
  };
};

// types.ts - Update the MeetingStackParamList
export type MeetingStackParamList = {
  JoinMeetingScreen: undefined;
  MeetingScreen: {
    callId: string;
  };
  GuestModeScreen: { // Add this missing screen
    callId: string;
    guestUserId: string;
    mode: 'guest' | 'anonymous';
  };
  GuestMeetingScreen: {
    callId: string;
    guestUserId: string;
    mode: 'guest' | 'anonymous';
  };
  ChatScreen: {
    callId: string;
  };
};

// Screen Types for MeetingUI
export type ScreenTypes =
  | 'lobby'
  | 'active-call'
  | 'loading'
  | 'error-join'
  | 'error-leave';

// App Global Store Types
export interface AppGlobalStore {
  userId: string;
  userName: string;
  userImageUrl: string;
  callId: string;
  chatLabelNoted: boolean;
  appEnvironment: 'dev' | 'prod';
}

// Props Types
export type JoinLiveStreamScreenProps = NativeStackScreenProps<
  LiveStreamParamList,
  'JoinLiveStream'
>;

export type QRScannerScreenProps = NativeStackScreenProps<
  LiveStreamParamList,
  'QRScanner'
>;

export type ViewerLiveStreamScreenProps = NativeStackScreenProps<
  LiveStreamParamList,
  'ViewerLiveStream'
>;

export type LiveStreamScreenProps = NativeStackScreenProps<
  LiveStreamParamList,
  'LiveStreamChoose'
>;

export type ChatScreenProps = NativeStackScreenProps<
  MeetingStackParamList,
  'ChatScreen'
>;

export type GuestMeetingScreenProps = NativeStackScreenProps<
  MeetingStackParamList,
  'GuestMeetingScreen'
>;

export type JoinMeetingScreenProps = NativeStackScreenProps<
  MeetingStackParamList,
  'JoinMeetingScreen'
>;

export type MeetingScreenProps = NativeStackScreenProps<
  MeetingStackParamList,
  'MeetingScreen'
>;

export type MeetingUIProps = NativeStackScreenProps<
  MeetingStackParamList,
  'MeetingScreen' | 'GuestMeetingScreen'
> & {
  callId: string;
};

// Call Stack Props
export type JoinCallScreenProps = NativeStackScreenProps<
  CallStackParamList,
  'JoinCallScreen'
>;

// App Mode Stack Props
export type ChooseAppModeScreenProps = NativeStackScreenProps<
  AppModeParamList,
  'ChooseAppModeScreen'
>;

// Theme Types
export interface AppTheme {
  colors: {
    static_white: string;
    static_grey: string;
    static_black: string;
    light_gray: string;
    primary: string;
    secondary: string;
    error: string;
    success: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}

// Component Prop Types
export interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  buttonStyle?: object;
}

export interface TextInputProps {
  placeholder: string;
  value: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  onChangeText: (text: string) => void;
  style?: object;
}

// Root Navigation Types
export type RootStackParamList = {
  // Add your root-level screens here
  AppMode: undefined;
  Meeting: undefined;
  Call: undefined;
  LiveStream: undefined;
  // Add other root-level screens as needed
};