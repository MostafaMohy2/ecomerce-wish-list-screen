import React from 'react';
import {
  I18nManager,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  AppColors,
  AppFontScaling,
  AppIconSizes,
  AppOpacity,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../theme/AppTheme';

export interface StackAppBarProps {
  title: string;
  onPressBack: () => void;
  onPressSearch?: () => void;
  onPressCart?: () => void;
  cartCount?: number;
  backLabel?: string;
  searchLabel?: string;
  cartLabel?: string;
  testIDPrefix: string;
}

const APP_BAR_HEIGHT = 56;
const BADGE_MIN_SIZE = 18;

const styles = StyleSheet.create({
  container: {
    height: APP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: AppSpacing.xs,
    backgroundColor: AppColors.surface,
  },
  sideActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: AppTouchTargets.minSize,
    height: AppTouchTargets.minSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: AppRadii.pill,
  },
  iconButtonPressed: {
    opacity: AppOpacity.pressed,
    backgroundColor: AppColors.surfaceSubtle,
  },
  title: {
    ...AppTypography.titleMedium,
    color: AppColors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  trailingPlaceholder: {
    width: AppTouchTargets.minSize,
  },
  mirroredIcon: {
    transform: [{ scaleX: -1 }],
  },
  cartBadge: {
    position: 'absolute',
    top: AppSpacing.xxs,
    end: AppSpacing.xxs,
    minWidth: BADGE_MIN_SIZE,
    height: BADGE_MIN_SIZE,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: AppSpacing.xxs,
  },
  cartBadgeText: {
    ...AppTypography.caption,
    color: AppColors.textInverse,
  },
});

export function StackAppBar({
  title,
  onPressBack,
  onPressSearch,
  onPressCart,
  cartCount,
  backLabel = 'Back',
  searchLabel = 'Search',
  cartLabel = 'Cart',
  testIDPrefix,
}: StackAppBarProps) {
  const showTrailing = Boolean(onPressSearch || onPressCart);

  return (
    <View style={styles.container}>
      <Pressable
        testID={`${testIDPrefix}.back`}
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        onPress={onPressBack}
        style={({ pressed }) => [
          styles.iconButton,
          pressed && styles.iconButtonPressed,
        ]}
      >
        <Ionicons
          name="arrow-back"
          size={AppIconSizes.md}
          color={AppColors.primary}
          style={I18nManager.isRTL ? styles.mirroredIcon : undefined}
        />
      </Pressable>

      <Text
        testID={`${testIDPrefix}.title`}
        accessibilityRole="header"
        numberOfLines={1}
        allowFontScaling
        maxFontSizeMultiplier={AppFontScaling.cappedNav}
        style={styles.title}
      >
        {title}
      </Text>

      {showTrailing ? (
        <View style={styles.sideActions}>
          {onPressSearch ? (
            <Pressable
              testID={`${testIDPrefix}.search`}
              accessibilityRole="button"
              accessibilityLabel={searchLabel}
              onPress={onPressSearch}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.iconButtonPressed,
              ]}
            >
              <Ionicons
                name="search-outline"
                size={AppIconSizes.md}
                color={AppColors.primary}
              />
            </Pressable>
          ) : null}

          {onPressCart ? (
            <Pressable
              testID={`${testIDPrefix}.cart`}
              accessibilityRole="button"
              accessibilityLabel={cartLabel}
              onPress={onPressCart}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.iconButtonPressed,
              ]}
            >
              <Ionicons
                name="cart-outline"
                size={AppIconSizes.md}
                color={AppColors.primary}
              />
              {typeof cartCount === 'number' && cartCount > 0 ? (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText} allowFontScaling={false}>
                    {cartCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          ) : null}
        </View>
      ) : (
        <View style={styles.trailingPlaceholder} />
      )}
    </View>
  );
}
