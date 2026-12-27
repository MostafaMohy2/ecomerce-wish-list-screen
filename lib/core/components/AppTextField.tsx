import React, { useState, type ComponentRef, type RefObject } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ReturnKeyTypeOptions,
  type TextInputProps,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  AppBorderWidths,
  AppColors,
  AppIconSizes,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../theme/AppTheme';

export type AppTextFieldVariant = 'inverse' | 'outlined';

export interface AppTextFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  variant?: AppTextFieldVariant;
  placeholder?: string;
  error?: string;
  isPassword?: boolean;
  isPasswordVisible?: boolean;
  onTogglePasswordVisibility?: () => void;
  passwordToggleLabel?: string;
  editable?: boolean;
  trailingActionIcon?: string;
  trailingActionLabel?: string;
  onTrailingActionPress?: () => void;
  inputRef?: RefObject<ComponentRef<typeof TextInput> | null>;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  textContentType?: TextInputProps['textContentType'];
  autoComplete?: TextInputProps['autoComplete'];
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  onBlur?: () => void;
  accessibilityHint?: string;
  testID?: string;
  trailingActionTestID?: string;
}

const OUTLINED_MIN_HEIGHT = 54;
const INVERSE_MIN_HEIGHT = 56;

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
    gap: AppSpacing.xs,
  },
  label: {
    ...AppTypography.bodyLarge,
    textAlign: 'auto',
  },
  labelOutlined: {
    color: AppColors.textPrimary,
  },
  labelInverse: {
    color: AppColors.textInverse,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: AppRadii.lg,
    backgroundColor: AppColors.surface,
    paddingStart: AppSpacing.md,
    paddingEnd: AppSpacing.xs,
  },
  containerOutlined: {
    minHeight: OUTLINED_MIN_HEIGHT,
    borderWidth: AppBorderWidths.thin,
    borderColor: AppColors.borderMuted,
  },
  containerInverse: {
    minHeight: INVERSE_MIN_HEIGHT,
    borderWidth: AppBorderWidths.thin,
    borderColor: 'transparent',
  },
  containerFocused: {
    borderWidth: AppBorderWidths.medium,
    borderColor: AppColors.borderStrong,
  },
  containerErrorOutlined: {
    borderWidth: AppBorderWidths.medium,
    borderColor: AppColors.borderError,
  },
  containerErrorInverse: {
    borderWidth: AppBorderWidths.medium,
    borderColor: AppColors.borderErrorOnPrimary,
  },
  input: {
    flex: 1,
    ...AppTypography.bodyMedium,
    color: AppColors.textPrimary,
    paddingVertical: AppSpacing.sm,
    textAlign: 'auto',
  },
  inputReadOnly: {
    color: AppColors.textSecondary,
  },
  trailingButton: {
    minWidth: AppTouchTargets.minSize,
    minHeight: AppTouchTargets.minSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...AppTypography.bodySmall,
    textAlign: 'auto',
  },
  errorTextOutlined: {
    color: AppColors.error,
  },
  errorTextInverse: {
    color: AppColors.errorOnPrimary,
  },
});

export function AppTextField({
  label,
  value,
  onChangeText,
  variant = 'outlined',
  placeholder,
  error,
  isPassword = false,
  isPasswordVisible = false,
  onTogglePasswordVisibility,
  passwordToggleLabel,
  editable = true,
  trailingActionIcon,
  trailingActionLabel,
  onTrailingActionPress,
  inputRef,
  keyboardType,
  autoCapitalize,
  textContentType,
  autoComplete,
  returnKeyType,
  onSubmitEditing,
  onBlur,
  accessibilityHint,
  testID,
  trailingActionTestID,
}: AppTextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const isInverse = variant === 'inverse';
  const hasError = Boolean(error);

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const resolvedErrorStyle = isInverse
    ? styles.containerErrorInverse
    : styles.containerErrorOutlined;

  const containerStyle = [
    styles.inputContainer,
    isInverse ? styles.containerInverse : styles.containerOutlined,
    isFocused && !hasError && styles.containerFocused,
    hasError && resolvedErrorStyle,
  ];

  return (
    <View style={styles.wrapper}>
      <Text
        allowFontScaling
        style={[
          styles.label,
          isInverse ? styles.labelInverse : styles.labelOutlined,
        ]}
      >
        {label}
      </Text>
      <View style={containerStyle}>
        <TextInput
          ref={inputRef}
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={AppColors.textPlaceholder}
          editable={editable}
          secureTextEntry={isPassword && !isPasswordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          textContentType={textContentType}
          autoComplete={autoComplete}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={handleFocus}
          onBlur={handleBlur}
          allowFontScaling
          accessibilityLabel={label}
          accessibilityHint={accessibilityHint}
          accessibilityState={{ disabled: !editable }}
          style={[styles.input, !editable && styles.inputReadOnly]}
        />
        {isPassword && onTogglePasswordVisibility ? (
          <Pressable
            testID={
              trailingActionTestID ??
              (testID ? `${testID}.togglePassword` : undefined)
            }
            accessibilityRole="button"
            accessibilityLabel={
              passwordToggleLabel ??
              (isPasswordVisible ? 'Hide password' : 'Show password')
            }
            hitSlop={AppTouchTargets.hitSlopIcon24}
            onPress={onTogglePasswordVisibility}
            style={styles.trailingButton}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={AppIconSizes.lg}
              color={AppColors.primary}
            />
          </Pressable>
        ) : null}
        {!isPassword && trailingActionIcon && onTrailingActionPress ? (
          <Pressable
            testID={
              trailingActionTestID ??
              (testID ? `${testID}.trailingAction` : undefined)
            }
            accessibilityRole="button"
            accessibilityLabel={trailingActionLabel ?? label}
            hitSlop={AppTouchTargets.hitSlopIcon24}
            onPress={onTrailingActionPress}
            style={styles.trailingButton}
          >
            <Ionicons
              name={trailingActionIcon}
              size={AppIconSizes.sm}
              color={AppColors.textPrimary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text
          testID={testID ? `${testID}.error` : undefined}
          allowFontScaling
          accessibilityLiveRegion="polite"
          style={[
            styles.errorText,
            isInverse ? styles.errorTextInverse : styles.errorTextOutlined,
          ]}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
