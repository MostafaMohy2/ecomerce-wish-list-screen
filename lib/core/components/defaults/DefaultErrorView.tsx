import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  AppColors,
  AppIconSizes,
  AppSpacing,
  AppTypography,
} from '../../theme/AppTheme';
import type { AppError } from '../../types/AppError';
import { AppButton } from '../AppButton';

export interface DefaultErrorViewProps {
  error: AppError;
  onRetry: () => void;
  title?: string;
  retryLabel?: string;
  compact?: boolean;
  testID?: string;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: AppSpacing.xl,
    paddingVertical: AppSpacing.xxxl,
    gap: AppSpacing.sm,
    backgroundColor: AppColors.surface,
  },
  containerCompact: {
    paddingHorizontal: AppSpacing.md,
    paddingVertical: AppSpacing.lg,
  },
  title: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
  message: {
    ...AppTypography.bodyMedium,
    color: AppColors.textSecondary,
    textAlign: 'center',
  },
  retryWrapper: {
    marginTop: AppSpacing.xs,
    alignSelf: 'stretch',
    maxWidth: 220,
  },
});

function getErrorIcon(kind: AppError['kind']): string {
  if (kind === 'network' || kind === 'timeout') {
    return 'cloud-offline-outline';
  }
  return 'alert-circle-outline';
}

function getDefaultTitle(kind: AppError['kind']): string {
  if (kind === 'network') {
    return 'No Connection';
  }
  if (kind === 'timeout') {
    return 'Request Timed Out';
  }
  return 'Something Went Wrong';
}

export function DefaultErrorView({
  error,
  onRetry,
  title,
  retryLabel = 'Retry',
  compact = false,
  testID = 'defaultErrorView',
}: DefaultErrorViewProps) {
  const iconName = getErrorIcon(error.kind);
  const resolvedTitle = title ?? getDefaultTitle(error.kind);

  return (
    <View
      testID={testID}
      style={[styles.container, compact && styles.containerCompact]}
    >
      <Ionicons
        name={iconName}
        size={AppIconSizes.emptyState}
        color={AppColors.error}
      />
      <Text allowFontScaling style={styles.title}>
        {resolvedTitle}
      </Text>
      <Text
        allowFontScaling
        accessibilityLiveRegion="polite"
        style={styles.message}
      >
        {error.message}
      </Text>
      <View style={styles.retryWrapper}>
        <AppButton
          testID={`${testID}.retry`}
          title={retryLabel}
          onPress={onRetry}
          variant={compact ? 'compact' : 'primary'}
        />
      </View>
    </View>
  );
}
