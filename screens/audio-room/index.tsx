import { Call, StreamCall } from '@stream-io/video-react-native-sdk';
import React from 'react';
import Room from './room';
import RoomList from './room-list';

export default function AudioRoom() {
    const [call, setCall] = React.useState<Call>();

    if (call) {
        return (
            <StreamCall call={call}>
                <Room onClose={() => setCall(undefined)} />
            </StreamCall>
        );
    }

    return <RoomList setCall={setCall} />;
}