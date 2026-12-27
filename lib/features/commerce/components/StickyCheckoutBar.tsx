import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '../../../core/components/AppButton';
import {
  AppComponentTokens,
  AppColors,
  AppShadows,
  AppSpacing,
  AppTypography,
} from '../../../core/theme/AppTheme';

export interface StickyCheckoutBarProps {
  totalLabel: string;
  formattedTotalPrice: string;
  ctaLabel: string;
  ctaLeadingIcon?: string;
  disabled?: boolean;
  isLoading?: boolean;
  onPressCta: () => void;
  testIDPrefix?: string;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.md,
    backgroundColor: AppComponentTokens.stickyCheckoutBar.backgroundColor,
    borderTopWidth: AppComponentTokens.stickyCheckoutBar.borderTopWidth,
    borderTopColor: AppComponentTokens.stickyCheckoutBar.borderTopColor,
    paddingHorizontal: AppSpacing.screenGutter,
    paddingTop: AppSpacing.sm,
    ...AppShadows.stickyBar,
  },
  priceColumn: {
    gap: AppSpacing.xxs,
  },
  totalLabel: {
    ...AppTypography.bodyLarge,
    color: AppColors.textSecondary,
  },
  totalPrice: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  ctaContainer: {
    flex: 1,
  },
});

export function StickyCheckoutBar({
  totalLabel,
  formattedTotalPrice,
  ctaLabel,
  ctaLeadingIcon = 'cart-outline',
  disabled = false,
  isLoading = false,
  onPressCta,
  testIDPrefix = 'productDetails',
}: StickyCheckoutBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, AppSpacing.md);

  return (
    <View style={[styles.container, { paddingBottom: bottomPadding }]}>
      <View style={styles.priceColumn}>
        <Text allowFontScaling style={styles.totalLabel}>
          {totalLabel}
        </Text>
        <Text
          testID={`${testIDPrefix}.sticky.totalPrice`}
          accessibilityRole="text"
          allowFontScaling
          style={styles.totalPrice}
        >
          {formattedTotalPrice}
        </Text>
      </View>

      <View style={styles.ctaContainer}>
        <AppButton
          testID={`${testIDPrefix}.button.addToCart`}
          title={ctaLabel}
          leadingIcon={ctaLeadingIcon}
          disabled={disabled}
          isLoading={isLoading}
          onPress={onPressCta}
          variant="primary"
        />
      </View>
    </View>
  );
}
