import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AppColors, AppMotion, AppRadii } from '../../theme/AppTheme';

export interface ShimmerBoxProps {
  width?: number | `${number}%`;
  height: number | `${number}%`;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: AppColors.shimmerBase,
  },
});

export function ShimmerBox({
  width = '100%',
  height,
  borderRadius = AppRadii.xs,
  style,
  testID,
}: ShimmerBoxProps) {
  const pulse = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (active) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(1);
      return;
    }

    const halfCycle = AppMotion.shimmerCycle / 2;
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: halfCycle,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: halfCycle,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();

    return () => {
      animation.stop();
    };
  }, [pulse, reduceMotion]);

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.box,
        { width, height, borderRadius, opacity: pulse },
        style,
      ]}
    />
  );
}
