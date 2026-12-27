import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppButton } from '../../../core/components/AppButton';
import { AppImage } from '../../../core/components/AppImage';
import {
  AppBorderWidths,
  AppColors,
  AppComponentTokens,
  AppFontScaling,
  AppIconSizes,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';

export interface WishlistItemCardProps {
  readonly productId: string;
  readonly title: string;
  readonly imageUri: string;
  readonly colorHex?: string;
  readonly colorLabel?: string;
  readonly formattedPrice: string;
  readonly formattedOriginalPrice?: string;
  readonly isAddingToCart?: boolean;
  readonly onPress: () => void;
  readonly onRemoveWishlist: () => void;
  readonly onAddToCart: () => void;
}

function WishlistItemCardComponent({
  productId,
  title,
  imageUri,
  colorHex,
  colorLabel,
  formattedPrice,
  formattedOriginalPrice,
  isAddingToCart = false,
  onPress,
  onRemoveWishlist,
  onAddToCart,
}: WishlistItemCardProps) {
  return (
    <Pressable
      testID={`wishlist.item.${productId}`}
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={styles.card}
    >
      <AppImage
        uri={imageUri}
        resizeMode="cover"
        accessibilityLabel={title}
        style={styles.thumbnail}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={AppFontScaling.cappedCard}
            style={styles.title}
          >
            {title}
          </Text>
          <Pressable
            testID={`wishlist.item.remove.${productId}`}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${title} from wishlist`}
            hitSlop={AppTouchTargets.hitSlopCompact}
            onPress={event => {
              event.stopPropagation?.();
              onRemoveWishlist();
            }}
            style={styles.heartButton}
          >
            <Ionicons
              name="heart"
              size={AppIconSizes.sm}
              color={AppColors.primary}
            />
          </Pressable>
        </View>

        {colorLabel ? (
          <View style={styles.metaRow}>
            {colorHex ? (
              <View style={[styles.colorDot, { backgroundColor: colorHex }]} />
            ) : null}
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={AppFontScaling.cappedCard}
              style={styles.metaText}
            >
              {colorLabel}
            </Text>
          </View>
        ) : null}

        <View style={styles.bottomRow}>
          <View style={styles.priceGroup}>
            <Text
              maxFontSizeMultiplier={AppFontScaling.cappedCard}
              style={styles.price}
            >
              {formattedPrice}
            </Text>
            {formattedOriginalPrice ? (
              <Text
                maxFontSizeMultiplier={AppFontScaling.cappedCard}
                style={styles.originalPrice}
              >
                {formattedOriginalPrice}
              </Text>
            ) : null}
          </View>
          <AppButton
            title="Add to Cart"
            onPress={onAddToCart}
            variant="compact"
            fullWidth={false}
            isLoading={isAddingToCart}
            testID={`wishlist.item.addToCart.${productId}`}
            style={styles.addToCartButton}
          />
        </View>
      </View>
    </Pressable>
  );
}

export const WishlistItemCard = memo(WishlistItemCardComponent);

const cardTokens = AppComponentTokens.productCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: AppColors.surface,
    borderRadius: AppRadii.lg,
    borderWidth: AppBorderWidths.thin,
    borderColor: AppColors.borderMuted,
    overflow: 'hidden',
    height: 114,
  },
  thumbnail: {
    width: 120,
    height: 114,
    borderTopStartRadius: AppRadii.lg,
    borderBottomStartRadius: AppRadii.lg,
    borderEndWidth: AppBorderWidths.thin,
    borderEndColor: AppColors.borderMuted,
  },
  content: {
    flex: 1,
    padding: AppSpacing.cardPadding,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
    marginEnd: AppSpacing.xs,
    textAlign: 'auto',
  },
  heartButton: {
    width: cardTokens.floatingHeartSize,
    height: cardTokens.floatingHeartSize,
    borderRadius: cardTokens.floatingHeartSize / 2,
    overflow: 'hidden',
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...AppShadows.floatingBadge,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: AppSpacing.xxs,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginEnd: AppSpacing.xs,
  },
  metaText: {
    ...AppTypography.bodyMedium,
    color: AppColors.textSecondary,
    textAlign: 'auto',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: AppSpacing.xs,
  },
  priceGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    flexShrink: 1,
    marginEnd: AppSpacing.xs,
  },
  price: {
    ...AppTypography.priceCurrent,
    color: AppColors.textPrimary,
    marginEnd: AppSpacing.xs,
  },
  originalPrice: {
    ...AppTypography.priceStrikethrough,
    color: AppColors.priceStrikethrough,
  },
  addToCartButton: {
    flexShrink: 0,
  },
});
