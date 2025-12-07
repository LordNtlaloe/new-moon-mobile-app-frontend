import {
    HangUpCallButton,
    ToggleCameraFaceButton,
    useTheme,
} from '@stream-io/video-react-native-sdk';
import { TopViewBackground } from '@stream-io/video-react-native-sdk/src/icons';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CallStatusBadge } from './call-status-badge';
import { LayoutSwitcherButton } from './layout-switcher-button';

export type TopControlsProps = {
    onHangupCallHandler?: () => void;
    isCallRecordingInProgress: boolean;
    isAwaitingResponse: boolean;
};

export const TopControls = ({
    onHangupCallHandler,
    isCallRecordingInProgress,
    isAwaitingResponse,
}: TopControlsProps) => {
    const [topControlsHeight, setTopControlsHeight] = useState<number>(0);
    const [topControlsWidth, setTopControlsWidth] = useState<number>(0);
    const styles = useStyles();
    const { theme } = useTheme();

    const onLayout: React.ComponentProps<typeof View>['onLayout'] = (event) => {
        const { height, width } = event.nativeEvent.layout;
        if (setTopControlsHeight) {
            setTopControlsHeight(height);
            setTopControlsWidth(width);
        }
    };

    return (
        <View>
            {/* Component for the background of the TopControls. Since it has a Linear Gradient, an SVG is used to render it. */}
            <TopViewBackground height={topControlsHeight} width={topControlsWidth} />
            <View style={styles.content} onLayout={onLayout}>
                <View style={styles.leftElement}>
                    <View style={styles.leftContent}>
                        <LayoutSwitcherButton />
                        <ToggleCameraFaceButton
                            backgroundColor={theme.colors.sheetPrimary}
                        />
                    </View>
                </View>
                <View style={styles.centerElement}>
                    <CallStatusBadge
                        isCallRecordingInProgress={isCallRecordingInProgress}
                        isAwaitingResponse={isAwaitingResponse}
                    />
                </View>
                <View style={styles.rightElement}>
                    <HangUpCallButton onPressHandler={onHangupCallHandler} />
                </View>
            </View>
        </View>
    );
};

const useStyles = () => {
    const { theme } = useTheme();
    return useMemo(
        () =>
            StyleSheet.create({
                content: {
                    position: 'absolute',
                    backgroundColor: theme.colors.sheetPrimary,
                    top: 0,
                    flexDirection: 'row',
                    paddingVertical: 2,
                    paddingHorizontal: theme.variants.spacingSizes.md,
                    alignItems: 'center',
                },
                leftElement: {
                    flex: 1,
                    alignItems: 'flex-start',
                },
                leftContent: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                },
                centerElement: {
                    flex: 1,
                    alignItems: 'center',
                },
                rightElement: {
                    flex: 1,
                    alignItems: 'flex-end',
                },
            }),
        [theme],
    );
};