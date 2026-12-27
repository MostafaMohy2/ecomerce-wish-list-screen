import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  AppColors,
  AppIconSizes,
  AppOpacity,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../theme/AppTheme';

export interface EmptyStateViewProps {
  icon: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
  testID?: string;
}

const ICON_BADGE_SIZE = 72;
const ICON_BADGE_COMPACT_SIZE = 56;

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
  iconBadge: {
    width: ICON_BADGE_SIZE,
    height: ICON_BADGE_SIZE,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeCompact: {
    width: ICON_BADGE_COMPACT_SIZE,
    height: ICON_BADGE_COMPACT_SIZE,
  },
  title: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
  titleCompact: {
    ...AppTypography.bodyLarge,
  },
  subtitle: {
    ...AppTypography.bodyMedium,
    color: AppColors.textSecondary,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: AppSpacing.xs,
    minHeight: AppTouchTargets.minSize,
    paddingHorizontal: AppSpacing.xl,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonPressed: {
    backgroundColor: AppColors.primaryPressed,
    opacity: AppOpacity.pressed,
  },
  actionLabel: {
    ...AppTypography.buttonLabelCompact,
    color: AppColors.textInverse,
  },
});

export function EmptyStateView({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  compact = false,
  testID = 'emptyStateView',
}: EmptyStateViewProps) {
  return (
    <View
      testID={testID}
      style={[styles.container, compact && styles.containerCompact]}
    >
      <View
        accessible={false}
        style={[styles.iconBadge, compact && styles.iconBadgeCompact]}
      >
        <Ionicons
          name={icon}
          size={compact ? AppIconSizes.xl : AppIconSizes.emptyState / 2}
          color={AppColors.primary}
        />
      </View>

      <Text style={[styles.title, compact && styles.titleCompact]}>
        {title}
      </Text>

      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

      {actionLabel && onAction ? (
        <Pressable
          testID={`${testID}.action`}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionButtonPressed,
          ]}
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
