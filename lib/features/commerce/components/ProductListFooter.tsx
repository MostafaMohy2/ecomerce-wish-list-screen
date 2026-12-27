import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ProductGridShimmer } from '../../../core/components/shimmer/ProductGridShimmer';
import {
  AppBorderWidths,
  AppColors,
  AppOpacity,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';
import type { PaginationStatus } from '../types';

export interface ProductListFooterProps {
  status: PaginationStatus;
  errorMessage?: string;
  onRetry: () => void;
}

const styles = StyleSheet.create({
  loadingContainer: {
    paddingTop: AppSpacing.md,
    paddingBottom: AppSpacing.xl,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: AppSpacing.screenGutter,
    paddingVertical: AppSpacing.lg,
    gap: AppSpacing.sm,
  },
  errorText: {
    ...AppTypography.bodySmall,
    color: AppColors.error,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: AppTouchTargets.minSize,
    paddingHorizontal: AppSpacing.xl,
    borderRadius: AppRadii.pill,
    borderWidth: AppBorderWidths.thin,
    borderColor: AppColors.borderStrong,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonPressed: {
    opacity: AppOpacity.pressed,
  },
  retryLabel: {
    ...AppTypography.buttonLabelCompact,
    color: AppColors.primary,
  },
  endSpacer: {
    height: AppSpacing.xl,
  },
});

export function ProductListFooter({
  status,
  errorMessage = 'Could not load more products. Please try again.',
  onRetry,
}: ProductListFooterProps) {
  if (status === 'loadingMore') {
    return (
      <View style={styles.loadingContainer}>
        <ProductGridShimmer
          count={2}
          horizontal={false}
          testID="productList.pagination.loading"
        />
      </View>
    );
  }

  if (status === 'loadMoreError') {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
        <Pressable
          testID="productList.pagination.retry"
          accessibilityRole="button"
          accessibilityLabel="Retry loading more products"
          onPress={onRetry}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.retryButtonPressed,
          ]}
        >
          <Text style={styles.retryLabel}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (status === 'endReached') {
    return <View style={styles.endSpacer} />;
  }

  return null;
}
