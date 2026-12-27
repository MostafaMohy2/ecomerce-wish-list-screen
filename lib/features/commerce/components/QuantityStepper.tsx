import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  AppComponentTokens,
  AppFontScaling,
  AppIconSizes,
  AppOpacity,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max: number;
  disabled?: boolean;
  decrementLabel?: string;
  incrementLabel?: string;
  onIncrement: () => void;
  onDecrement: () => void;
  testIDPrefix?: string;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppComponentTokens.quantityStepper.backgroundColor,
    borderRadius: AppComponentTokens.quantityStepper.borderRadius,
    height: AppComponentTokens.quantityStepper.height,
    paddingHorizontal: AppSpacing.sm,
    gap: AppSpacing.md,
  },
  containerDisabled: {
    opacity: AppOpacity.disabled,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: AppOpacity.disabled,
  },
  buttonPressed: {
    opacity: AppOpacity.pressed,
  },
  count: {
    ...AppTypography.titleSmall,
    color: AppComponentTokens.quantityStepper.contentColor,
    fontVariant: ['tabular-nums'],
    minWidth: AppSpacing.lg,
    textAlign: 'center',
  },
});

export function QuantityStepper({
  value,
  min = 1,
  max,
  disabled = false,
  decrementLabel = 'Decrease quantity',
  incrementLabel = 'Increase quantity',
  onIncrement,
  onDecrement,
  testIDPrefix = 'productDetails.stepper',
}: QuantityStepperProps) {
  const isDecrementDisabled = disabled || value <= min;
  const isIncrementDisabled = disabled || max <= 0 || value >= max;

  return (
    <View style={[styles.container, disabled && styles.containerDisabled]}>
      <Pressable
        testID={`${testIDPrefix}.decrement`}
        accessibilityRole="button"
        accessibilityLabel={decrementLabel}
        accessibilityState={{ disabled: isDecrementDisabled }}
        hitSlop={AppTouchTargets.hitSlopIcon24}
        disabled={isDecrementDisabled}
        onPress={onDecrement}
        style={({ pressed }) => [
          styles.button,
          isDecrementDisabled && styles.buttonDisabled,
          pressed && !isDecrementDisabled && styles.buttonPressed,
        ]}
      >
        <Ionicons
          name="remove-circle-outline"
          size={AppIconSizes.md}
          color={AppComponentTokens.quantityStepper.contentColor}
        />
      </Pressable>

      <Text
        testID={`${testIDPrefix}.count`}
        accessibilityRole="text"
        accessibilityLiveRegion="polite"
        allowFontScaling
        maxFontSizeMultiplier={AppFontScaling.cappedNav}
        style={styles.count}
      >
        {String(value)}
      </Text>

      <Pressable
        testID={`${testIDPrefix}.increment`}
        accessibilityRole="button"
        accessibilityLabel={incrementLabel}
        accessibilityState={{ disabled: isIncrementDisabled }}
        hitSlop={AppTouchTargets.hitSlopIcon24}
        disabled={isIncrementDisabled}
        onPress={onIncrement}
        style={({ pressed }) => [
          styles.button,
          isIncrementDisabled && styles.buttonDisabled,
          pressed && !isIncrementDisabled && styles.buttonPressed,
        ]}
      >
        <Ionicons
          name="add-circle-outline"
          size={AppIconSizes.md}
          color={AppComponentTokens.quantityStepper.contentColor}
        />
      </Pressable>
    </View>
  );
}
