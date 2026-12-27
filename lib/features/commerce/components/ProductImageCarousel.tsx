import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppImage } from '../../../core/components/AppImage';
import {
  AppBorderWidths,
  AppColors,
  AppIconSizes,
  AppOpacity,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
} from '../../../core/theme/AppTheme';

export interface ProductImageCarouselProps {
  images: readonly string[];
  productTitle: string;
  isWishlisted: boolean;
  isTogglingWishlist?: boolean;
  wishlistLabel?: string;
  onToggleWishlist: () => void;
  testIDPrefix?: string;
}

const CAROUSEL_HEIGHT = 300;
const HEART_BADGE_SIZE = 32;
const DOT_SIZE = 8;
const ACTIVE_DOT_WIDTH = 20;

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: AppSpacing.screenGutter,
    height: CAROUSEL_HEIGHT,
    borderRadius: AppRadii.lg,
    borderWidth: AppBorderWidths.thin,
    borderColor: AppColors.borderMuted,
    backgroundColor: AppColors.surfaceSubtle,
    overflow: 'hidden',
  },
  slide: {
    height: CAROUSEL_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surfaceSubtle,
  },
  wishlistBadge: {
    position: 'absolute',
    top: AppSpacing.md,
    end: AppSpacing.md,
    width: HEART_BADGE_SIZE,
    height: HEART_BADGE_SIZE,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...AppShadows.floatingBadge,
  },
  wishlistBadgePressed: {
    opacity: AppOpacity.pressed,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: AppSpacing.sm,
    start: AppSpacing.none,
    end: AppSpacing.none,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: AppSpacing.xxs,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surface,
    borderWidth: AppBorderWidths.thin,
    borderColor: AppColors.primary,
  },
  dotActive: {
    width: ACTIVE_DOT_WIDTH,
    backgroundColor: AppColors.primary,
  },
});

export function ProductImageCarousel({
  images,
  productTitle,
  isWishlisted,
  isTogglingWishlist = false,
  wishlistLabel,
  onToggleWishlist,
  testIDPrefix = 'productDetails',
}: ProductImageCarouselProps) {
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const slideWidth = Math.max(width - AppSpacing.screenGutter * 2, 0);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (slideWidth <= 0) {
        return;
      }
      const nextIndex = Math.round(
        event.nativeEvent.contentOffset.x / slideWidth,
      );
      if (nextIndex >= 0 && nextIndex < images.length) {
        setActiveIndex(nextIndex);
      }
    },
    [images.length, slideWidth],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<string> | null | undefined, index: number) => ({
      length: slideWidth,
      offset: slideWidth * index,
      index,
    }),
    [slideWidth],
  );

  const renderSlide = useCallback(
    ({ item, index }: ListRenderItemInfo<string>) => (
      <View style={[styles.slide, { width: slideWidth }]}>
        <AppImage
          uri={item}
          style={styles.image}
          resizeMode="cover"
          priority="high"
          accessibilityLabel={`${productTitle} ${index + 1}`}
        />
      </View>
    ),
    [productTitle, slideWidth],
  );

  const keyExtractor = useCallback(
    (item: string, index: number) => `${item}-${index}`,
    [],
  );

  const resolvedWishlistLabel =
    wishlistLabel ??
    (isWishlisted ? 'Remove from wishlist' : 'Add to wishlist');

  return (
    <View testID={`${testIDPrefix}.carousel`} style={styles.wrapper}>
      {images.length > 0 ? (
        <FlatList
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={keyExtractor}
          renderItem={renderSlide}
          getItemLayout={getItemLayout}
          onMomentumScrollEnd={handleMomentumScrollEnd}
        />
      ) : (
        <View style={styles.fallback}>
          <Ionicons
            name="image-outline"
            size={AppIconSizes.emptyState}
            color={AppColors.textSecondary}
          />
        </View>
      )}

      <Pressable
        testID={`${testIDPrefix}.button.wishlist`}
        accessibilityRole="button"
        accessibilityLabel={resolvedWishlistLabel}
        accessibilityState={{
          selected: isWishlisted,
          busy: isTogglingWishlist,
        }}
        hitSlop={AppTouchTargets.hitSlopStandard}
        disabled={isTogglingWishlist}
        onPress={onToggleWishlist}
        style={({ pressed }) => [
          styles.wishlistBadge,
          pressed && styles.wishlistBadgePressed,
        ]}
      >
        <Ionicons
          name={isWishlisted ? 'heart' : 'heart-outline'}
          size={AppIconSizes.sm}
          color={AppColors.primary}
        />
      </Pressable>

      {images.length > 1 ? (
        <View style={styles.dotsContainer}>
          {images.map((_, index) => (
            <View
              key={`dot-${index}`}
              testID={`${testIDPrefix}.carousel.dot.${index}`}
              style={[styles.dot, index === activeIndex && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
