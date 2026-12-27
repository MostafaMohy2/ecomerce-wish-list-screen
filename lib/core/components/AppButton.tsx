import React from 'react';
import {
  ActivityIndicator,
  I18nManager,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  AppBorderWidths,
  AppColors,
  AppIconSizes,
  AppOpacity,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../theme/AppTheme';

export type AppButtonVariant = 'primary' | 'inverse' | 'compact' | 'outline';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  isLoading?: boolean;
  disabled?: boolean;
  leadingIcon?: string;
  trailingIcon?: string;
  mirrorTrailingIconInRtl?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

const PRIMARY_MIN_HEIGHT = 52;

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: AppRadii.pill,
    gap: AppSpacing.xs,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  primary: {
    minHeight: PRIMARY_MIN_HEIGHT,
    paddingHorizontal: AppSpacing.xl,
    backgroundColor: AppColors.primary,
  },
  primaryPressed: {
    backgroundColor: AppColors.primaryPressed,
  },
  inverse: {
    minHeight: PRIMARY_MIN_HEIGHT,
    paddingHorizontal: AppSpacing.xl,
    backgroundColor: AppColors.surface,
  },
  inversePressed: {
    backgroundColor: AppColors.surfaceSubtle,
    opacity: AppOpacity.pressed,
  },
  compact: {
    minHeight: AppTouchTargets.minSize,
    paddingHorizontal: AppSpacing.md,
    backgroundColor: AppColors.primary,
  },
  outline: {
    minHeight: PRIMARY_MIN_HEIGHT,
    paddingHorizontal: AppSpacing.xl,
    backgroundColor: AppColors.surface,
    borderWidth: AppBorderWidths.thin,
    borderColor: AppColors.borderStrong,
  },
  outlinePressed: {
    backgroundColor: AppColors.surfaceTint,
  },
  disabled: {
    opacity: AppOpacity.disabled,
  },
  label: {
    ...AppTypography.buttonLabel,
  },
  labelCompact: {
    ...AppTypography.buttonLabelCompact,
  },
  labelOnPrimary: {
    color: AppColors.textInverse,
  },
  labelOnSurface: {
    color: AppColors.primary,
  },
  mirroredIcon: {
    transform: [{ scaleX: -1 }],
  },
});

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  mirrorTrailingIconInRtl = false,
  fullWidth,
  accessibilityLabel,
  accessibilityHint,
  testID,
  style,
}: AppButtonProps) {
  const isDisabled = disabled || isLoading;
  const isDarkBg = variant === 'primary' || variant === 'compact';
  const inkColor = isDarkBg ? AppColors.textInverse : AppColors.primary;
  const iconSize = variant === 'compact' ? AppIconSizes.sm : AppIconSizes.lg;
  const shouldFullWidth = fullWidth ?? variant !== 'compact';
  const shouldMirrorTrailing = mirrorTrailingIconInRtl && I18nManager.isRTL;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        shouldFullWidth && styles.fullWidth,
        pressed && !isDisabled && variant === 'primary' && styles.primaryPressed,
        pressed && !isDisabled && variant === 'compact' && styles.primaryPressed,
        pressed && !isDisabled && variant === 'inverse' && styles.inversePressed,
        pressed && !isDisabled && variant === 'outline' && styles.outlinePressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={inkColor} />
      ) : (
        <>
          {leadingIcon ? (
            <Ionicons name={leadingIcon} size={iconSize} color={inkColor} />
          ) : null}
          <Text
            allowFontScaling
            style={[
              variant === 'compact' ? styles.labelCompact : styles.label,
              isDarkBg ? styles.labelOnPrimary : styles.labelOnSurface,
            ]}
          >
            {title}
          </Text>
          {trailingIcon ? (
            <Ionicons
              name={trailingIcon}
              size={iconSize}
              color={inkColor}
              style={shouldMirrorTrailing ? styles.mirroredIcon : undefined}
            />
          ) : null}
        </>
      )}
    </Pressable>
  );
}
