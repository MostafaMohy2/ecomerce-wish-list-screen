import React, { memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppImage } from '../../../core/components/AppImage';
import {
  AppBorderWidths,
  AppColors,
  AppComponentTokens,
  AppFontScaling,
  AppIconSizes,
  AppOpacity,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';
import { AppFormatters } from '../../../core/utils/AppFormatters';

export type ProductCardLayout = 'grid' | 'horizontal';

export interface ProductCardProps {
  id: string;
  title: string;
  subtitle?: string;
  imageUri?: string | null;
  formattedPrice: string;
  formattedOriginalPrice?: string;
  ratingAverage?: number;
  reviewLabel?: string;
  isWishlisted?: boolean;
  isAddingToCart?: boolean;
  cartCount?: number;
  layout?: ProductCardLayout;
  onPress?: (productId: string) => void;
  onToggleWishlist?: (productId: string) => void;
  onAddToCart?: (productId: string) => void;
  testIDPrefix?: string;
  style?: StyleProp<ViewStyle>;
}

const CARD_TOKENS = AppComponentTokens.productCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: CARD_TOKENS.backgroundColor,
    borderRadius: CARD_TOKENS.borderRadius,
    borderWidth: CARD_TOKENS.borderWidth,
    borderColor: CARD_TOKENS.borderColor,
    overflow: 'hidden',
  },
  cardGrid: {
    flex: 1,
  },
  cardHorizontal: {
    width: CARD_TOKENS.horizontalWidth,
  },
  cardPressed: {
    opacity: AppOpacity.pressed,
  },
  imageWrapper: {
    width: '100%',
    height: CARD_TOKENS.imageHeight,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  wishlistButton: {
    position: 'absolute',
    top: AppSpacing.xs,
    end: AppSpacing.xs,
    width: CARD_TOKENS.floatingHeartSize,
    height: CARD_TOKENS.floatingHeartSize,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...AppShadows.floatingBadge,
  },
  wishlistButtonPressed: {
    opacity: AppOpacity.pressed,
  },
  content: {
    flex: 1,
    paddingHorizontal: AppSpacing.cardPadding,
    paddingVertical: AppSpacing.cardPaddingCompact,
    justifyContent: 'space-between',
    gap: AppSpacing.xs,
  },
  textGroup: {
    gap: AppSpacing.xxs,
  },
  title: {
    ...AppTypography.bodyMedium,
    color: AppColors.textPrimary,
  },
  subtitle: {
    ...AppTypography.bodySmall,
    color: AppColors.textSecondary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xxs,
  },
  reviewText: {
    ...AppTypography.bodySmall,
    color: AppColors.textPrimary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.xs,
  },
  priceGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: AppSpacing.xxs,
  },
  priceCurrent: {
    ...AppTypography.priceCard,
    color: AppColors.textPrimary,
  },
  priceOriginal: {
    ...AppTypography.priceStrikethrough,
    color: AppColors.priceStrikethrough,
  },
  addButton: {
    width: CARD_TOKENS.addFabSize,
    height: CARD_TOKENS.addFabSize,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: AppBorderWidths.hairline,
    borderColor: AppColors.primary,
  },
  addButtonPressed: {
    backgroundColor: AppColors.primaryPressed,
  },
  addButtonDisabled: {
    opacity: AppOpacity.disabled,
  },
  addButtonCount: {
    ...AppTypography.caption,
    color: AppColors.textInverse,
  },
});

interface ProductCardMediaProps {
  id: string;
  title: string;
  imageUri?: string | null;
  isWishlisted: boolean;
  testIDPrefix: string;
  onToggleWishlist: (event: GestureResponderEvent) => void;
}

function ProductCardMedia({
  id,
  title,
  imageUri,
  isWishlisted,
  testIDPrefix,
  onToggleWishlist,
}: ProductCardMediaProps) {
  return (
    <View style={styles.imageWrapper}>
      <AppImage
        uri={imageUri}
        resizeMode="cover"
        accessible={false}
        testID={`${testIDPrefix}.image.${id}`}
        style={styles.image}
      />
      <Pressable
        testID={`${testIDPrefix}.wishlist.${id}`}
        hitSlop={AppTouchTargets.hitSlopCompact}
        accessibilityRole="button"
        accessibilityState={{ selected: isWishlisted }}
        accessibilityLabel={
          isWishlisted
            ? `Remove ${title} from wishlist`
            : `Add ${title} to wishlist`
        }
        onPress={onToggleWishlist}
        style={({ pressed }) => [
          styles.wishlistButton,
          pressed && styles.wishlistButtonPressed,
        ]}
      >
        <Ionicons
          name={isWishlisted ? 'heart' : 'heart-outline'}
          size={AppIconSizes.sm}
          color={AppColors.primary}
        />
      </Pressable>
    </View>
  );
}

interface ProductCardFooterProps {
  id: string;
  title: string;
  ratingDisplay: string;
  isAddingToCart: boolean;
  cartCount: number;
  testIDPrefix: string;
  onAddToCart: (event: GestureResponderEvent) => void;
}

function ProductCardFooter({
  id,
  title,
  ratingDisplay,
  isAddingToCart,
  cartCount,
  testIDPrefix,
  onAddToCart,
}: ProductCardFooterProps) {
  return (
    <View style={styles.footerRow}>
      <View style={styles.ratingRow}>
        <Text
          style={styles.reviewText}
          maxFontSizeMultiplier={AppFontScaling.cappedCard}
        >
          {ratingDisplay}
        </Text>
        <Ionicons
          name="star"
          size={AppIconSizes.xs}
          color={AppColors.ratingStar}
        />
      </View>

      <Pressable
        testID={`${testIDPrefix}.addToCart.${id}`}
        hitSlop={AppTouchTargets.hitSlopCompact}
        disabled={isAddingToCart}
        accessibilityRole="button"
        accessibilityState={{ busy: isAddingToCart }}
        accessibilityLabel={`Add ${title} to cart`}
        onPress={onAddToCart}
        style={({ pressed }) => [
          styles.addButton,
          pressed && styles.addButtonPressed,
          isAddingToCart && styles.addButtonDisabled,
        ]}
      >
        {isAddingToCart ? (
          <ActivityIndicator size="small" color={AppColors.textInverse} />
        ) : cartCount > 0 ? (
          <Text
            style={styles.addButtonCount}
            allowFontScaling={false}
            testID={`${testIDPrefix}.cartCount.${id}`}
          >
            {cartCount}
          </Text>
        ) : (
          <Ionicons
            name="add"
            size={AppIconSizes.sm}
            color={AppColors.textInverse}
          />
        )}
      </Pressable>
    </View>
  );
}

function ProductCardComponent({
  id,
  title,
  subtitle,
  imageUri,
  formattedPrice,
  formattedOriginalPrice,
  ratingAverage = 0,
  reviewLabel,
  isWishlisted = false,
  isAddingToCart = false,
  cartCount = 0,
  layout = 'grid',
  onPress,
  onToggleWishlist,
  onAddToCart,
  testIDPrefix = 'productCard',
  style,
}: ProductCardProps) {
  const ratingDisplay =
    reviewLabel ?? `Review (${AppFormatters.formatRating(ratingAverage)})`;

  const handleToggleWishlist = (event: GestureResponderEvent) => {
    event.stopPropagation();
    onToggleWishlist?.(id);
  };

  const handleAddToCart = (event: GestureResponderEvent) => {
    event.stopPropagation();
    if (!isAddingToCart) {
      onAddToCart?.(id);
    }
  };

  return (
    <Pressable
      testID={`${testIDPrefix}.${id}`}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${formattedPrice}`}
      onPress={onPress ? () => onPress(id) : undefined}
      style={({ pressed }) => [
        styles.card,
        layout === 'horizontal' ? styles.cardHorizontal : styles.cardGrid,
        pressed && styles.cardPressed,
        style,
      ]}
    >
      <ProductCardMedia
        id={id}
        title={title}
        imageUri={imageUri}
        isWishlisted={isWishlisted}
        testIDPrefix={testIDPrefix}
        onToggleWishlist={handleToggleWishlist}
      />

      <View style={styles.content}>
        <View style={styles.textGroup}>
          <Text
            style={styles.title}
            numberOfLines={subtitle ? 1 : 2}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={styles.subtitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.priceGroup}>
          <Text
            style={styles.priceCurrent}
            maxFontSizeMultiplier={AppFontScaling.cappedCard}
            numberOfLines={1}
          >
            {formattedPrice}
          </Text>
          {formattedOriginalPrice ? (
            <Text
              style={styles.priceOriginal}
              maxFontSizeMultiplier={AppFontScaling.cappedCard}
              numberOfLines={1}
            >
              {formattedOriginalPrice}
            </Text>
          ) : null}
        </View>

        <ProductCardFooter
          id={id}
          title={title}
          ratingDisplay={ratingDisplay}
          isAddingToCart={isAddingToCart}
          cartCount={cartCount}
          testIDPrefix={testIDPrefix}
          onAddToCart={handleAddToCart}
        />
      </View>
    </Pressable>
  );
}

export const ProductCard = memo(ProductCardComponent);
