import React from 'react';
import {
  I18nManager,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppAssets } from '../constants/AppAssets';
import {
  AppColors,
  AppComponentTokens,
  AppIconSizes,
  AppOpacity,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../theme/AppTheme';

export interface RouteSearchHeaderProps {
  searchQuery?: string;
  onChangeSearchQuery?: (text: string) => void;
  onSubmitSearch?: () => void;
  onClearSearch?: () => void;
  onPressCart?: () => void;
  cartCount?: number;
  onPressBack?: () => void;
  backTestID?: string;
  placeholder?: string;
  showLogo?: boolean;
  editable?: boolean;
  testID?: string;
}

const SEARCH_HEADER_TOKENS = AppComponentTokens.searchHeader;
const LOGO_HEIGHT = 28;
const LOGO_WIDTH = 92;
const BADGE_MIN_SIZE = 18;

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: SEARCH_HEADER_TOKENS.backgroundColor,
  },
  container: {
    backgroundColor: SEARCH_HEADER_TOKENS.backgroundColor,
    paddingHorizontal: AppSpacing.screenGutter,
    paddingTop: AppSpacing.xs,
    paddingBottom: AppSpacing.sm,
    gap: AppSpacing.sm,
  },
  logo: {
    height: LOGO_HEIGHT,
    width: LOGO_WIDTH,
    alignSelf: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
  iconButton: {
    width: AppTouchTargets.minSize,
    height: AppTouchTargets.minSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    opacity: AppOpacity.pressed,
  },
  backIconRtl: {
    transform: [{ scaleX: -1 }],
  },
  inputContainer: {
    flex: 1,
    minHeight: AppTouchTargets.minSize,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: SEARCH_HEADER_TOKENS.inputRadius,
    borderColor: SEARCH_HEADER_TOKENS.inputBorderColor,
    borderWidth: SEARCH_HEADER_TOKENS.inputBorderWidth,
    paddingHorizontal: AppSpacing.sm,
    gap: AppSpacing.xs,
    backgroundColor: SEARCH_HEADER_TOKENS.backgroundColor,
  },
  input: {
    flex: 1,
    ...AppTypography.bodyMedium,
    color: SEARCH_HEADER_TOKENS.textColor,
    paddingVertical: AppSpacing.xs,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  clearButton: {
    alignItems: 'center',
    justifyContent: 'center',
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

export function RouteSearchHeader({
  searchQuery = '',
  onChangeSearchQuery,
  onSubmitSearch,
  onClearSearch,
  onPressCart,
  cartCount,
  onPressBack,
  backTestID = 'header.button.back',
  placeholder = 'what do you search for?',
  showLogo = true,
  editable = true,
  testID = 'routeSearchHeader',
}: RouteSearchHeaderProps) {
  const hasQuery = searchQuery.length > 0;

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea} testID={testID}>
      <View style={styles.container}>
        {showLogo ? (
          <Image
            source={AppAssets.routeLogoBlue}
            style={styles.logo}
            resizeMode="contain"
            accessible={false}
          />
        ) : null}

        <View style={styles.row}>
          {onPressBack ? (
            <Pressable
              testID={backTestID}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onPressBack}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.iconButtonPressed,
              ]}
            >
              <Ionicons
                name="arrow-back"
                size={AppIconSizes.lg}
                color={SEARCH_HEADER_TOKENS.iconColor}
                style={I18nManager.isRTL ? styles.backIconRtl : undefined}
              />
            </Pressable>
          ) : null}

          <View style={styles.inputContainer}>
            <Ionicons
              name="search-outline"
              size={AppIconSizes.md}
              color={SEARCH_HEADER_TOKENS.iconColor}
              accessible={false}
            />
            <TextInput
              testID="header.input.search"
              accessibilityRole="search"
              accessibilityLabel="Search products"
              value={searchQuery}
              onChangeText={onChangeSearchQuery}
              onSubmitEditing={onSubmitSearch}
              placeholder={placeholder}
              placeholderTextColor={SEARCH_HEADER_TOKENS.placeholderColor}
              style={styles.input}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              editable={editable}
              allowFontScaling
            />
            {hasQuery && onClearSearch ? (
              <Pressable
                testID="header.button.clearSearch"
                hitSlop={AppTouchTargets.hitSlopIcon24}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={onClearSearch}
                style={({ pressed }) => [
                  styles.clearButton,
                  pressed && styles.iconButtonPressed,
                ]}
              >
                <Ionicons
                  name="close-circle"
                  size={AppIconSizes.sm}
                  color={AppColors.textSecondary}
                />
              </Pressable>
            ) : null}
          </View>

          <Pressable
            testID="header.button.cart"
            accessibilityRole="button"
            accessibilityLabel="Open cart"
            onPress={onPressCart}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.iconButtonPressed,
            ]}
          >
            <Ionicons
              name="cart-outline"
              size={AppIconSizes.xl}
              color={SEARCH_HEADER_TOKENS.iconColor}
            />
            {typeof cartCount === 'number' && cartCount > 0 ? (
              <View style={styles.cartBadge} testID="header.badge.cartCount">
                <Text style={styles.cartBadgeText} allowFontScaling={false}>
                  {cartCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default RouteSearchHeader;
